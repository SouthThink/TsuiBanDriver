import request from "@/utils/request";

const BASE_URL = '/yzr';

export function searchAllInfo(data) {
  return request(BASE_URL,{
    url: "/searchAllInfo",
    method: "post",
    data,
  });
}

export function addRssLink(data) {
  return request(BASE_URL,{
    url: "/addRssLink",
    method: "post",
    data,
  });
}

export function getSubgroupInfo(data) {
  return request(BASE_URL,{
    url: "/getSubgroupInfo",
    method: "post",
    data,
  });
}

// ---------- 下载器状态与配置 ----------
export function getDownloaderStatus() {
  return request(BASE_URL,{
    url: "/downloader/status",
    method: "get",
  });
}

export function getDownloaderConfig() {
  return request(BASE_URL,{
    url: "/downloader/config",
    method: "get",
  });
}

export function saveDownloaderConfig(data) {
  return request(BASE_URL,{
    url: "/downloader/config",
    method: "post",
    data,
  });
}

export function testDownloaderConnection(data) {
  return request(BASE_URL,{
    url: "/downloader/test",
    method: "post",
    data,
  });
}

// ---------- 种子 ----------
export function getTorrentList() {
  return request(BASE_URL,{
    url: "/torrents",
    method: "get",
  });
}

export function addTorrents(data) {
  return request(BASE_URL,{
    url: "/torrents",
    method: "post",
    data,
  });
}

// 种子动作：pause/resume/forceStart/recheck/reannounce
export function torrentsAction(data) {
  return request(BASE_URL,{
    url: "/torrents/action",
    method: "post",
    data,
  });
}

export function deleteTorrents(data) {
  return request(BASE_URL,{
    url: "/torrents/remove",
    method: "post",
    data,
  });
}

export function setLocation(data) {
  return request(BASE_URL,{
    url: "/torrents/location",
    method: "post",
    data,
  });
}

// ---------- RSS 订阅 ----------
export function getRssFeeds(params) {
  return request(BASE_URL,{
    url: "/rss/feeds",
    method: "get",
    params,
  });
}

export function addFeed(data) {
  return request(BASE_URL,{
    url: "/rss/feeds",
    method: "post",
    data,
  });
}

export function renameFeed(data) {
  return request(BASE_URL,{
    url: "/rss/feeds/rename",
    method: "post",
    data,
  });
}

export function deleteFeeds(data) {
  return request(BASE_URL,{
    url: "/rss/feeds/remove",
    method: "post",
    data,
  });
}

export function refreshFeeds(data) {
  return request(BASE_URL,{
    url: "/rss/feeds/refresh",
    method: "post",
    data,
  });
}

export function markAsRead(data) {
  return request(BASE_URL,{
    url: "/rss/articles/read",
    method: "post",
    data,
  });
}

// ---------- RSS 自动下载规则 ----------
export function getRssRules() {
  return request(BASE_URL,{
    url: "/rss/rules",
    method: "get",
  });
}

export function saveRule(data) {
  return request(BASE_URL,{
    url: "/rss/rules",
    method: "post",
    data,
  });
}

export function removeRule(data) {
  return request(BASE_URL,{
    url: "/rss/rules/remove",
    method: "post",
    data,
  });
}

export function matchingArticles(data) {
  return request(BASE_URL,{
    url: "/rss/rules/matches",
    method: "post",
    data,
  });
}

export function matchRule(data) {
  return request(BASE_URL,{
      method: "post",
      url:"/matchRule",
      data,
  });
}

export function getRuleList(params) {
  return request(BASE_URL,{
    url: "/getRuleList",
    method: "get",
    params,
  });
}

export function addEditRule(data) {
  return request(BASE_URL,{
      method: "post",
      url:"/addEditRule",
      data,
  });
}

export function getRuleInfoList(params) {
  return request(BASE_URL,{
    url: "/getRuleInfoList",
    method: "get",
    params,
  });
}

export function deleteRule(data) {
  return request(BASE_URL,{
      method: "post",
      url:"/deleteRule",
      data,
  });
}

export function allVersion(params) {
  return request(BASE_URL,{
    url: "/allVersion",
    method: "get",
    params,
  });
}

// 预设 AI 服务商列表
export function getAiProviders() {
  return request(BASE_URL, {
    url: "/aiProviders",
    method: "get",
  });
}

// 获取服务商模型目录，供设置页直接选择添加
export function fetchAiModels(data) {
  return request(BASE_URL, {
    url: "/fetchAiModels",
    method: "post",
    data,
    silent: true,
  });
}

// 启动 AI 生成：后端后台执行，返回对话 ID；前端通过事件接口获取输出
export function startAiChat(data) {
  return request(BASE_URL,{
    url: "/aiChat",
    method: "post",
    data,
  });
}

// 拉取指定对话当前任务的输出事件（offset 支持续传）
export function getAiChatEvents(params) {
  return request(BASE_URL,{
    url: "/aiChatEvents",
    method: "get",
    params,
    silent: true,
  });
}

export function stopAiChat(data) {
  return request(BASE_URL,{
    url: "/aiChatStop",
    method: "post",
    data,
  });
}

export function getAiConversations(params) {
  return request(BASE_URL,{
    url: "/aiConversations",
    method: "get",
    params,
  });
}

export function getAiConversation(params, options = {}) {
  return request(BASE_URL,{
    url: "/aiConversation",
    method: "get",
    params,
    silent: !!options.silent,
  });
}

export function newAiConversation(data) {
  return request(BASE_URL,{
    url: "/newAiConversation",
    method: "post",
    data,
  });
}

export function deleteAiConversation(data) {
  return request(BASE_URL,{
    url: "/deleteAiConversation",
    method: "post",
    data,
  });
}

export function renameAiConversation(data) {
  return request(BASE_URL,{
    url: "/renameAiConversation",
    method: "post",
    data,
  });
}

export function getAiChatConfig() {
  return request(BASE_URL,{
    url: "/aiChatConfig",
    method: "get",
  });
}

export function saveAiChatConfig(data) {
  return request(BASE_URL,{
    method: "post",
    url: "/saveAiChatConfig",
    data,
  });
}

export function getSearchConfig(params) {
  return request(BASE_URL,{
    url: "/getSearchConfig",
    method: "get",
    params,
  });
}

export function saveSearchConfigApi(data) {
  return request(BASE_URL,{
    method: "post",
    url:"/saveSearchConfig",
    data,
  });
}

export function testProxy(data) {
  return request(BASE_URL,{
    method: "post",
    url:"/testProxy",
    data,
  });
}

// 全局代理设置：开关、地址与各功能路由
export function getProxyConfig() {
  return request(BASE_URL, {
    url: "/getProxyConfig",
    method: "get",
  });
}

export function saveProxyConfig(data) {
  return request(BASE_URL, {
    url: "/saveProxyConfig",
    method: "post",
    data,
  });
}

export function getUrlConfig() {
  return request(BASE_URL,{
    method: "get",
    url:"/getUrlConfig",
  });
}

export function saveUrlConfig(data) {
  return request(BASE_URL,{
    method: "post",
    url:"/saveUrlConfig",
    data,
  });
}

// 用户数据：观看历史与个性化设置（按用户名）；高频调用加 silent，失败不弹提示
export function getUserData(params) {
  return request(BASE_URL,{
    url: "/getUserData",
    method: "get",
    params,
    silent: true,
  });
}

export function getHistory(params) {
  return request(BASE_URL,{
    url: "/getHistory",
    method: "get",
    params,
    silent: true,
  });
}

export function saveHistory(data) {
  return request(BASE_URL,{
    url: "/saveHistory",
    method: "post",
    data,
    silent: true,
  });
}

// 标记番剧已读：首页卡片的「新」标签消失（已读状态按账户保存在后端）
export function markAnimeRead(data) {
  return request(BASE_URL,{
    url: "/markAnimeRead",
    method: "post",
    data,
    silent: true,
  });
}

export function saveUserSettings(data) {
  return request(BASE_URL,{
    url: "/saveUserSettings",
    method: "post",
    data,
    silent: true,
  });
}

export function getScanConfig() {
  return request(BASE_URL,{
    url: "/getScanConfig",
    method: "get",
  });
}

export function saveScanConfig(data) {
  return request(BASE_URL,{
    url: "/saveScanConfig",
    method: "post",
    data,
  });
}

// 立刻触发一次媒体库扫描，mode 为 "fast"（快速）或 "full"（完全）
export function scanLibrary(mode = "full") {
  return request(BASE_URL,{
    url: "/scanLibrary",
    method: "post",
    data: { mode },
  });
}

export function bangumiProxy(subpath, config = {}) {
  const safePath = subpath.replace(/^\/+/, "");
  return request(BASE_URL,{
    url: `/proxy/${safePath}`,
    method: (config.method || "get").toLowerCase(),
    params: config.params,
    data: config.data,
  });
}

export function searchBangumi(params) {
  return request(BASE_URL,{
    url: "/bangumi/search",
    method: "get",
    params,
  });
}

export function bangumiList(params) {
  return request(BASE_URL,{
    url: "/bangumiList",
    method: "get",
    params,
  });
}

// 番剧详情页：animeId（本地番剧）与 bgmId（时间表）二选一
export function bangumiDetail(params) {
  return request(BASE_URL,{
    url: "/bangumiDetail",
    method: "get",
    params,
  });
}

// 手动重新识别：本地番剧库中已识别的作品
export function localBangumi(params) {
  return request(BASE_URL,{
    url: "/localBangumi",
    method: "get",
    params,
  });
}

// 手动重新识别：在弹弹play 上搜索番剧
export function searchAnime(params) {
  return request(BASE_URL,{
    url: "/searchAnime",
    method: "get",
    params,
  });
}

// 手动重新识别：某个作品的剧集列表
export function animeEpisodes(params) {
  return request(BASE_URL,{
    url: "/animeEpisodes",
    method: "get",
    params,
  });
}

// 手动重新识别：把指定文件改判到某个作品与剧集
export function rematchFile(data) {
  return request(BASE_URL,{
    url: "/rematchFile",
    method: "post",
    data,
  });
}

// 字幕组随片外挂字体（视频同目录 / fonts 子目录），供前端 ASS 渲染器加载
export function getFontList(params) {
  return request(BASE_URL,{
    url: "/getFontList",
    method: "get",
    params,
  });
}

export function getAuthStatus() {
  return request(BASE_URL,{
    url: "/authStatus",
    method: "get",
  });
}

export function authLogin(data) {
  return request(BASE_URL,{
    url: "/authLogin",
    method: "post",
    data,
  });
}

export function getAuthConfig() {
  return request(BASE_URL,{
    url: "/getAuthConfig",
    method: "get",
  });
}

export function saveAuthConfig(data) {
  return request(BASE_URL,{
    url: "/saveAuthConfig",
    method: "post",
    data,
  });
}

// 查询当前用户角色（第一个创建的用户为管理员）
export function getCurrentUser(params) {
  return request(BASE_URL,{
    url: "/currentUser",
    method: "get",
    params,
  });
}

// 重启后端进程
export function restartBackend() {
  return request(BASE_URL,{
    url: "/restartBackend",
    method: "post",
  });
}

// 本地版本更新（仅管理员）：检查同目录下的新版 exe
export function checkLocalUpdate(params) {
  return request(BASE_URL, {
    url: "/checkLocalUpdate",
    method: "get",
    params,
  });
}

// 本地版本更新（仅管理员）：切换到指定新版 exe 并重启
export function applyLocalUpdate(data) {
  return request(BASE_URL, {
    url: "/applyLocalUpdate",
    method: "post",
    data,
  });
}

// ---------- 部署机文件系统浏览（管理员选择文件夹） ----------
export function getFsRoots(params) {
  return request(BASE_URL, {
    url: "/fs/roots",
    method: "get",
    params,
  });
}

export function getFsList(params, options = {}) {
  return request(BASE_URL, {
    url: "/fs/list",
    method: "get",
    params,
    silent: !!options.silent,
  });
}

export function createFsFolder(data) {
  return request(BASE_URL, {
    url: "/fs/mkdir",
    method: "post",
    data,
  });
}
