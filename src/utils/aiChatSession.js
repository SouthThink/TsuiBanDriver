// AI 会话前端控制器：只负责显示与轮询后端任务事件
// 生成完全在后端进行，离开页面/刷新浏览器都不会中断；返回时按对话 ID 续接
import { ref } from "vue";

import {
  getAiChatEvents,
  getAiChatConfig,
  getAiProviders,
  saveAiChatConfig,
  getAiConversation,
  getAiConversations,
  startAiChat,
  stopAiChat,
} from "@/api/yzrServer.js";
import { translate } from "@/utils/translate";
import { username } from "@/utils/user";

const LAST_CONV_KEY = "ai_last_conversation_id";
const POLL_INTERVAL = 350;

export const conversations = ref([]);
export const currentConvId = ref(null);
export const messages = ref([]);
export const loading = ref(false);
export const streamingItems = ref([]);

// 当前选中的服务商与模型（对话页可切换）
export const activeProvider = ref("");
export const activeModel = ref("");
export const modelOptions = ref([]);

let scrollHandler = null;
let pollTimer = null;
let pollOffset = 0;
// 每次切换/新建/发送都会递增，用于丢弃过期的异步回调
let runToken = 0;

export const setScrollHandler = (handler) => {
  scrollHandler = handler;
};

const scrollToBottom = () => {
  scrollHandler?.();
};

const getLastConv = () => {
  try {
    return localStorage.getItem(LAST_CONV_KEY) || "";
  } catch {
    return "";
  }
};

const setCurrentConversation = (id) => {
  currentConvId.value = id || null;
  try {
    if (id) localStorage.setItem(LAST_CONV_KEY, id);
    else localStorage.removeItem(LAST_CONV_KEY);
  } catch {}
};

export const loadConversations = async () => {
  try {
    const res = await getAiConversations({ username: username.value });
    if (res.code === 200 && Array.isArray(res.data)) {
      conversations.value = res.data;
    }
  } catch {}
};

// ---- 服务商 / 模型 ----

export const loadModelOptions = async () => {
  try {
    const [providerRes, configRes] = await Promise.all([
      getAiProviders(),
      getAiChatConfig(),
    ]);
    const presets = providerRes?.data?.presets || [];
    const config = configRes?.data || {};
    const providers = config.providers || {};

    const options = [];
    for (const preset of presets) {
      const entry = providers[preset.id];
      if (entry && entry.enabled && entry.api_key && entry.models?.length) {
        options.push({ id: preset.id, name: preset.name, models: entry.models });
      }
    }
    for (const [id, entry] of Object.entries(providers)) {
      if (
        !presets.some((p) => p.id === id) &&
        entry &&
        entry.enabled &&
        entry.api_key &&
        entry.models?.length
      ) {
        options.push({ id, name: entry.name || id, models: entry.models });
      }
    }
    modelOptions.value = options;

    const all = options.flatMap((o) => o.models.map((m) => ({ providerId: o.id, model: m })));
    const saved = config.provider
      ? all.find((x) => x.providerId === config.provider && x.model === config.model)
      : null;
    const fallback = saved || all[0] || { providerId: "", model: "" };
    activeProvider.value = fallback.providerId;
    activeModel.value = fallback.model;
    // 持久化最后生效的模型，刷新页面后仍沿用
    if (
      fallback.providerId &&
      (config.provider !== fallback.providerId || config.model !== fallback.model)
    ) {
      saveAiChatConfig({ provider: fallback.providerId, model: fallback.model }).catch(() => {});
    }
  } catch {}
};

export const setActiveModel = async (providerId, model) => {
  activeProvider.value = providerId;
  activeModel.value = model;
  try {
    await saveAiChatConfig({ provider: providerId, model });
  } catch {}
};

// ---- 事件渲染 ----

const appendText = (content) => {
  if (!content) return;
  // 正常输出开始后，重试/思考提示不再需要
  if (streamingItems.value.some((i) => i.type === "retry" || i.type === "thinking")) {
    streamingItems.value = streamingItems.value.filter(
      (i) => i.type !== "retry" && i.type !== "thinking"
    );
  }
  const last = streamingItems.value[streamingItems.value.length - 1];
  if (last && last.type === "text") {
    last.content += content;
  } else {
    streamingItems.value.push({ type: "text", content });
  }
};

const applyEvent = (event) => {
  if (!event) return;
  const type = event.type || "";

  switch (type) {
    case "conversation_id":
      setCurrentConversation(event.content);
      break;

    case "thinking":
      if (!streamingItems.value.some((i) => i.type === "thinking")) {
        streamingItems.value.push({ type: "thinking" });
      }
      break;

    case "retry": {
      // 重试提示：清掉思考中，连续重试只保留最新一条，避免堆叠
      streamingItems.value = streamingItems.value.filter(
        (i) => i.type !== "thinking" && i.type !== "retry"
      );
      streamingItems.value.push({ type: "retry", content: event.content || "" });
      break;
    }

    case "tool_call":
      streamingItems.value = streamingItems.value.filter(
        (i) => i.type !== "thinking" && i.type !== "retry"
      );
      streamingItems.value.push({
        type: "tool_call",
        name: event.name || "",
        args: event.arguments
          ? typeof event.arguments === "string"
            ? event.arguments
            : JSON.stringify(event.arguments, null, 2)
          : JSON.stringify(event, null, 2),
      });
      break;

    case "tool_result":
      streamingItems.value.push({
        type: "tool_result",
        result: event.result != null ? event.result : "",
        component: event.component || null,
        data: event.data || null,
      });
      break;

    case "reply_chunk":
      appendText(event.content);
      break;

    case "reply_complete":
    case "done":
      break;

    default:
      // error 或未知类型：直接把内容作为文本展示
      appendText(event.content);
  }
};

// ---- 轮询 ----

const stopPolling = () => {
  if (pollTimer) {
    clearTimeout(pollTimer);
    pollTimer = null;
  }
};

const schedulePoll = (token) => {
  stopPolling();
  pollTimer = setTimeout(() => {
    pollTimer = null;
    pollEvents(token);
  }, POLL_INTERVAL);
};

const finalizeRun = async (token) => {
  stopPolling();
  if (token !== runToken) return;
  streamingItems.value = [];
  loading.value = false;

  const convId = currentConvId.value;
  if (convId) {
    try {
      const res = await getAiConversation({ id: convId, username: username.value }, { silent: true });
      if (token === runToken && res.code === 200 && res.data) {
        messages.value = res.data.display_messages || [];
      }
    } catch {}
  }
  scrollToBottom();
  loadConversations();
};

const consumeSnapshot = async (data, token) => {
  if (token !== runToken || !data) return;

  const events = Array.isArray(data.events) ? data.events : [];
  events.forEach(applyEvent);
  pollOffset = Number(data.next || pollOffset + events.length);

  if (data.status === "running") {
    loading.value = true;
    scrollToBottom();
    schedulePoll(token);
  } else if (data.status === "none") {
    // 任务不存在（后端重启等），保留已加载的对话内容
    loading.value = false;
  } else {
    await finalizeRun(token);
  }
};

const pollEvents = async (token) => {
  if (token !== runToken) return;
  const convId = currentConvId.value;
  if (!convId) {
    loading.value = false;
    return;
  }
  try {
    const res = await getAiChatEvents({
      conversation_id: convId,
      offset: pollOffset,
      username: username.value,
    });
    if (token !== runToken) return;
    if (res.code !== 200 || !res.data) {
      schedulePoll(token);
      return;
    }
    await consumeSnapshot(res.data, token);
  } catch {
    if (token === runToken) schedulePoll(token);
  }
};

// ---- 对外操作 ----

// 打开对话：加载已保存内容，并续接该对话仍在运行的任务
export const openConversation = async (convId) => {
  const token = ++runToken;
  stopPolling();
  setCurrentConversation(convId);
  loading.value = false;
  streamingItems.value = [];
  pollOffset = 0;

  try {
    const res = await getAiConversation({ id: convId, username: username.value }, { silent: true });
    if (token !== runToken) return;
    if (res.code === 200 && res.data) {
      messages.value = res.data.display_messages || [];
    }
  } catch {}

  try {
    const res = await getAiChatEvents({
      conversation_id: convId,
      offset: 0,
      username: username.value,
    });
    if (token !== runToken || res.code !== 200 || !res.data) {
      scrollToBottom();
      return;
    }
    const data = res.data;
    if (data.status === "running") {
      // 重新接续：把本轮的提问补回界面，再回放已产生的事件
      if (data.message) {
        const last = messages.value[messages.value.length - 1];
        if (!last || last.role !== "user" || last.content !== data.message) {
          messages.value.push({ role: "user", content: data.message, time: Date.now() });
        }
      }
      streamingItems.value = [];
      pollOffset = 0;
      loading.value = true;
      await consumeSnapshot(data, token);
    }
  } catch {}
  scrollToBottom();
};

// 页面重新挂载时恢复最后一次对话（刷新浏览器或切换页面后返回）
export const restoreSession = async () => {
  if (pollTimer || loading.value) return;
  const saved = currentConvId.value || getLastConv();
  if (!saved) return;
  await openConversation(saved);
};

export const startNewChat = () => {
  runToken += 1;
  stopPolling();
  setCurrentConversation(null);
  messages.value = [];
  streamingItems.value = [];
  loading.value = false;
  pollOffset = 0;
};

export const sendAiMessage = async (text) => {
  const token = ++runToken;
  stopPolling();
  messages.value.push({ role: "user", content: text, time: Date.now() });
  scrollToBottom();
  loading.value = true;
  streamingItems.value = [];
  pollOffset = 0;

  try {
    const res = await startAiChat({
      message: text,
      conversation_id: currentConvId.value,
      username: username.value,
      provider: activeProvider.value,
      model: activeModel.value,
    });
    if (token !== runToken) return;
    if (res.code !== 200 || !res.data) {
      throw new Error(res.msg || "启动对话失败");
    }
    setCurrentConversation(res.data.conversation_id || currentConvId.value);
    pollOffset = 0;
    pollEvents(token);
  } catch {
    if (token !== runToken) return;
    loading.value = false;
    streamingItems.value.push({
      type: "text",
      content: translate("请求失败请检查后端服务"),
    });
  }
};

export const stopGeneration = async () => {
  const convId = currentConvId.value;
  if (!convId) return;
  try {
    await stopAiChat({ conversation_id: convId, username: username.value });
  } catch {}
  // 继续轮询，等后端收尾落盘后自动刷新
};
