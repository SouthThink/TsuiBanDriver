import request from "@/utils/request";

const BASE_URL = '/api';

// 统一请求封装：所有 GET/POST 都走这里，减少重复并方便统一追加选项（silent 等）。
// options 会原样透传给 request（如 { silent: true }），不要传 url/method 以免覆盖。
function requestGet(url, params, options = {}) {
  return request(BASE_URL, {
    url,
    method: "get",
    params,
    ...options,
  });
}

function requestPost(url, data, options = {}) {
  return request(BASE_URL, {
    url,
    method: "post",
    data,
    ...options,
  });
}

export function searchAllInfo(data) {
  return requestPost("/searchAllInfo", data);
}

export function addRssLink(data) {
  return requestPost("/addRssLink", data);
}

export function getSubgroupInfo(data) {
  return requestPost("/getSubgroupInfo", data);
}

// ---------- 下载器状态与配置 ----------
export function getDownloaderStatus() {
  return requestGet("/downloader/status");
}

export function getDownloaderConfig() {
  return requestGet("/downloader/config");
}

export function saveDownloaderConfig(data) {
  return requestPost("/downloader/config", data);
}

export function testDownloaderConnection(data) {
  return requestPost("/downloader/test", data);
}

// ---------- 种子 ----------
export function getTorrentList() {
  return requestGet("/torrents");
}

export function addTorrents(data) {
  return requestPost("/torrents", data);
}

// 种子动作：pause/resume/forceStart/recheck/reannounce
export function torrentsAction(data) {
  return requestPost("/torrents/action", data);
}

export function deleteTorrents(data) {
  return requestPost("/torrents/remove", data);
}

export function setLocation(data) {
  return requestPost("/torrents/location", data);
}

// ---------- RSS 订阅 ----------
export function getRssFeeds(params) {
  return requestGet("/rss/feeds", params);
}

export function addFeed(data) {
  return requestPost("/rss/feeds", data);
}

export function renameFeed(data) {
  return requestPost("/rss/feeds/rename", data);
}

export function deleteFeeds(data) {
  return requestPost("/rss/feeds/remove", data);
}

export function refreshFeeds(data) {
  return requestPost("/rss/feeds/refresh", data);
}

export function markAsRead(data) {
  return requestPost("/rss/articles/read", data);
}

// ---------- RSS 自动下载规则 ----------
export function getRssRules() {
  return requestGet("/rss/rules");
}

export function saveRule(data) {
  return requestPost("/rss/rules", data);
}

export function removeRule(data) {
  return requestPost("/rss/rules/remove", data);
}

export function matchingArticles(data) {
  return requestPost("/rss/rules/matches", data);
}

export function matchRule(data) {
  return requestPost("/matchRule", data);
}

export function getRuleList(params) {
  return requestGet("/getRuleList", params);
}

export function addEditRule(data) {
  return requestPost("/addEditRule", data);
}

export function getRuleInfoList(params) {
  return requestGet("/getRuleInfoList", params);
}

export function deleteRule(data) {
  return requestPost("/deleteRule", data);
}

export function allVersion(params) {
  return requestGet("/allVersion", params);
}

// 预设 AI 服务商列表
export function getAiProviders() {
  return requestGet("/aiProviders");
}

// 获取服务商模型目录，供设置页直接选择添加
export function fetchAiModels(data) {
  return requestPost("/fetchAiModels", data, { silent: true });
}

// 启动 AI 生成：后端后台执行，返回对话 ID；前端通过事件接口获取输出
export function startAiChat(data) {
  return requestPost("/aiChat", data);
}

// 拉取指定对话当前任务的输出事件（offset 支持续传）
export function getAiChatEvents(params) {
  return requestGet("/aiChatEvents", params, { silent: true });
}

export function stopAiChat(data) {
  return requestPost("/aiChatStop", data);
}

export function getAiConversations(params) {
  return requestGet("/aiConversations", params);
}

export function getAiConversation(params, options = {}) {
  return requestGet("/aiConversation", params, { silent: !!options.silent });
}

export function deleteAiConversation(data) {
  return requestPost("/deleteAiConversation", data);
}

export function getAiChatConfig() {
  return requestGet("/aiChatConfig");
}

export function saveAiChatConfig(data) {
  return requestPost("/saveAiChatConfig", data);
}

export function getSearchConfig(params) {
  return requestGet("/getSearchConfig", params);
}

export function saveSearchConfigApi(data) {
  return requestPost("/saveSearchConfig", data);
}

export function testProxy(data) {
  return requestPost("/testProxy", data);
}

// 全局代理设置：开关、地址与各功能路由
export function getProxyConfig() {
  return requestGet("/getProxyConfig");
}

export function saveProxyConfig(data) {
  return requestPost("/saveProxyConfig", data);
}

export function getUrlConfig() {
  return requestGet("/getUrlConfig");
}

export function saveUrlConfig(data) {
  return requestPost("/saveUrlConfig", data);
}

// 用户数据：观看历史与个性化设置（按用户名）；高频调用加 silent，失败不弹提示
export function getUserData(params) {
  return requestGet("/getUserData", params, { silent: true });
}

export function getHistory(params) {
  return requestGet("/getHistory", params, { silent: true });
}

export function saveHistory(data) {
  return requestPost("/saveHistory", data, { silent: true });
}

// 标记番剧已读：首页卡片的「新」标签消失（已读状态按账户保存在后端）
export function markAnimeRead(data) {
  return requestPost("/markAnimeRead", data, { silent: true });
}

export function saveUserSettings(data) {
  return requestPost("/saveUserSettings", data, { silent: true });
}

export function getScanConfig() {
  return requestGet("/getScanConfig");
}

export function saveScanConfig(data) {
  return requestPost("/saveScanConfig", data);
}

// 立刻触发一次媒体库扫描，mode 为 "fast"（快速）或 "full"（完全）
export function scanLibrary(mode = "full") {
  return requestPost("/scanLibrary", { mode });
}

export function bangumiProxy(subpath, config = {}) {
  // 动态 method / params / data，保留单独实现
  const safePath = subpath.replace(/^\/+/, "");
  return request(BASE_URL, {
    url: `/proxy/${safePath}`,
    method: (config.method || "get").toLowerCase(),
    params: config.params,
    data: config.data,
  });
}

export function searchBangumi(params) {
  return requestGet("/bangumi/search", params);
}

export function bangumiList(params) {
  return requestGet("/bangumiList", params);
}

// 番剧详情页：animeId（本地番剧）与 bgmId（时间表）二选一
export function bangumiDetail(params) {
  return requestGet("/bangumiDetail", params);
}

// 手动重新识别：本地番剧库中已识别的作品
export function localBangumi(params) {
  return requestGet("/localBangumi", params);
}

// 手动重新识别：在弹弹play 上搜索番剧
export function searchAnime(params) {
  return requestGet("/searchAnime", params);
}

// 手动重新识别：某个作品的剧集列表
export function animeEpisodes(params) {
  return requestGet("/animeEpisodes", params);
}

// 手动重新识别：把指定文件改判到某个作品与剧集
export function rematchFile(data) {
  return requestPost("/rematchFile", data);
}

// 字幕组随片外挂字体（视频同目录 / fonts 子目录），供前端 ASS 渲染器加载
export function getFontList(params) {
  return requestGet("/getFontList", params);
}

export function getAuthStatus() {
  return requestGet("/authStatus");
}

export function authLogin(data) {
  return requestPost("/authLogin", data);
}

export function getAuthConfig() {
  return requestGet("/getAuthConfig");
}

export function saveAuthConfig(data) {
  return requestPost("/saveAuthConfig", data);
}

// 查询当前用户角色（第一个创建的用户为管理员）
export function getCurrentUser(params) {
  return requestGet("/currentUser", params);
}

// 重启后端进程
export function restartBackend() {
  return requestPost("/restartBackend");
}

// 本地版本更新（仅管理员）：检查同目录下的新版 exe
export function checkLocalUpdate(params) {
  return requestGet("/checkLocalUpdate", params);
}

// 本地版本更新（仅管理员）：切换到指定新版 exe 并重启
export function applyLocalUpdate(data) {
  return requestPost("/applyLocalUpdate", data);
}

// ---------- 部署机文件系统浏览（管理员选择文件夹） ----------
export function getFsRoots(params) {
  return requestGet("/fs/roots", params);
}

export function getFsList(params, options = {}) {
  return requestGet("/fs/list", params, { silent: !!options.silent });
}

export function createFsFolder(data) {
  return requestPost("/fs/mkdir", data);
}
