//计算文件大小
const fileSize = (size) => {
  if (size < 1024) {
    return size + "B";
  } else if (size < 1024 * 1024) {
    return (size / 1024).toFixed(2) + "KB";
  } else if (size < 1024 * 1024 * 1024) {
    return (size / 1024 / 1024).toFixed(2) + "MB";
  } else {
    return (size / 1024 / 1024 / 1024).toFixed(2) + "GB";
  }
};

//时间戳转换成日期格式（0 表示尚未完成）
const formatDate = (timestamp) => {
  if (!timestamp) return "--";
  const date = new Date(timestamp * 1000);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hour = date.getHours();
  const minute = date.getMinutes();
  const second = date.getSeconds();
  return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
};

//秒数转换成时间格式（-1 表示下载器未给出预计时间）
const formatTime = (seconds) => {
  if (seconds === null || seconds === undefined || seconds < 0) {
    return "--:--:--";
  }

  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  // 补零函数
  const pad = (num) => num.toString().padStart(2, "0");

  // 根据天数判断输出格式
  return days > 0
    // ? `${days}天${pad(hours)}:${pad(minutes)}:${pad(remainingSeconds)}`
    ? `大于${days}天`
    : `${pad(hours)}:${pad(minutes)}:${pad(remainingSeconds)}`;
};

//转换下载速度
const formatSpeed = (speed) => {
  if (speed < 1024) {
    return speed + "B/s";
  } else if (speed < 1024 * 1024) {
    return (speed / 1024).toFixed(2) + "KB/s";
  } else if (speed < 1024 * 1024 * 1024) {
    return (speed / 1024 / 1024).toFixed(2) + "MB/s";
  } else {
    return (speed / 1024 / 1024 / 1024).toFixed(2) + "GB/s";
  }
};

//状态转换成中文（键为下载器统一返回的 state 字段）
const stateText = (state) => {
  let stateType = {
    downloading: "下载中",
    metadata: "获取元数据",
    seeding: "做种中",
    paused: "已暂停",
    queued: "排队中",
    checking: "校验中",
    allocating: "分配空间",
    moving: "移动中",
    error: "出错",
    unknown: "未知",
  };
  // 未收录的状态直接返回原始值，避免状态更新后界面空白
  return stateType[state] || state || stateType.unknown;
};
//状态转换成颜色
const stateColor = (state) => {
  let stateType = {
    downloading: "success",
    metadata: "warning",
    seeding: "success",
    paused: "info",
    queued: "primary",
    checking: "warning",
    allocating: "warning",
    moving: "info",
    error: "danger",
    unknown: "info",
  };
  return stateType[state] || "info";
};

// 深度比较两个对象是否相等
const deepEqual = (a, b) => {
  // 如果两个对象相等，则返回true
  if (a === b) return true;
  // 如果两个对象中有一个不是对象，或者两个对象都是null，则返回false
  if (
    typeof a !== "object" ||
    a === null ||
    typeof b !== "object" ||
    b === null
  )
    return false;
  // 获取两个对象的键
  let keysA = Object.keys(a),
    keysB = Object.keys(b);
  // 如果两个对象的键的数量不相等，则返回false
  if (keysA.length !== keysB.length) return false;
  // 遍历第一个对象的键
  for (let key of keysA) {
    // 如果第二个对象不包含该键，或者该键对应的值不相等，则返回false
    if (!keysB.includes(key) || !deepEqual(a[key], b[key])) return false;
  }
  // 如果所有键都相等，则返回true
  return true;
};

import { computed } from "vue";
//获取屏幕宽度
const screenWidth = window.innerWidth;
const isMobile = computed(() => screenWidth <= 768);
const setSize = computed(() => {
  if (isMobile.value) {
    return '100%';
  } else {
    return '50%';
  }
});

export {
  fileSize,
  formatDate,
  formatTime,
  formatSpeed,
  stateText,
  deepEqual,
  stateColor,
  setSize,
  isMobile,
  screenWidth,
};
