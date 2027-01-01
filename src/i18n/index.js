// 非官方台灣繁體中文 i18n：預設 zh-TW，?lang=en 切回英文。
// 以批次 MutationObserver 翻譯介面文字節點與 aria-label/title/placeholder；
// 使用者訊息內容（.msg-text 等）一律跳過，不翻譯使用者寫的內容。
import { zhTW } from "./zh-TW.js";
import { en } from "./en.js";

const catalogs = { "zh-TW": zhTW, en };
let locale = "zh-TW";

export function setLocale(next) {
  locale = catalogs[next] ? next : "zh-TW";
  if (typeof document !== "undefined") document.documentElement.lang = locale === "en" ? "en" : "zh-Hant-TW";
}
export function getLocale() { return locale; }

// 動態字串（數量、名稱插入）的語意翻譯規則；名稱本身不翻譯。
const patterns = [
  [/^(\d+) repl(?:y|ies)$/, (m) => `${m[1]} 則回覆`],
  [/^(\d+) new repl(?:y|ies)$/, (m) => `${m[1]} 則新回覆`],
  [/^Show (\d+) more repl(?:y|ies)$/, (m) => `再顯示 ${m[1]} 則回覆`],
  [/^Show (\d+) more lines$/, (m) => `再顯示 ${m[1]} 行`],
  [/^(\d+) members?$/, (m) => `${m[1]} 位成員`],
  [/^(\d+) members?, view details$/, (m) => `${m[1]} 位成員，檢視詳細資訊`],
  [/^(\d+) files?$/, (m) => `${m[1]} 個檔案`],
  [/^(\d+) new messages?$/, (m) => `${m[1]} 則新訊息`],
  [/^(\d+) new$/, (m) => `${m[1]} 則新的`],
  [/^(\d+) unread$/, (m) => `${m[1]} 則未讀`],
  [/^(\d+) mentions?$/, (m) => `${m[1]} 則提及`],
  [/^(\d+) results?(, more available)?$/, (m) => `${m[1]} 項結果${m[2] ? "，還有更多" : ""}`],
  [/^(\d+) channels?$/, (m) => `${m[1]} 個頻道`],
  [/^(\d+) (?:person|people)$/, (m) => `${m[1]} 人`],
  [/^(\d+) guests?$/, (m) => `${m[1]} 位訪客`],
  [/^(\d+) saved$/, (m) => `${m[1]} 項已儲存`],
  [/^(\d+) scheduled$/, (m) => `${m[1]} 項已排程`],
  [/^(\d+) unsent$/, (m) => `${m[1]} 項未傳送`],
  [/^(\d+) reminders?$/, (m) => `${m[1]} 項提醒`],
  [/^(\d+) to join$/, (m) => `${m[1]} 個可加入`],
  [/^(\d+) you could join$/, (m) => `${m[1]} 個你可以加入`],
  [/^(\d+) min$/, (m) => `${m[1]} 分鐘`],
  [/^(\d+) hr (\d+) min$/, (m) => `${m[1]} 小時 ${m[2]} 分鐘`],
  [/^(\d+) minutes? ago$/, (m) => `${m[1]} 分鐘前`],
  [/^(\d+) hours? ago$/, (m) => `${m[1]} 小時前`],
  [/^(\d+) days? ago$/, (m) => `${m[1]} 天前`],
  [/^today at (.+)$/, (m) => `今天 ${m[1]}`],
  [/^yesterday at (.+)$/, (m) => `昨天 ${m[1]}`],
  [/^Message (#.+)$/, (m) => `在 ${m[1]} 傳訊息`],
  [/^Message (.+)$/, (m) => `傳訊息給 ${m[1]}`],
  [/^Join (#.+)$/, (m) => `加入 ${m[1]}`],
  [/^Joined (.+) as a guest$/, (m) => `已以訪客身分加入 ${m[1]}`],
  [/^Joined (#.+)$/, (m) => `已加入 ${m[1]}`],
  [/^Joined (.+)$/, (m) => `已加入 ${m[1]}`],
  [/^Leave (#.+)\?$/, (m) => `要離開 ${m[1]} 嗎？`],
  [/^Left (#.+)$/, (m) => `已離開 ${m[1]}`],
  [/^Delete (#.+)\?$/, (m) => `要刪除 ${m[1]} 嗎？`],
  [/^Delete #(.+)$/, (m) => `刪除 #${m[1]}`],
  [/^Archive (#.+)\?$/, (m) => `要封存 ${m[1]} 嗎？`],
  [/^Edit (#.+)$/, (m) => `編輯 ${m[1]}`],
  [/^Created (#.+)$/, (m) => `已建立 ${m[1]}`],
  [/^Add people to (#.+)$/, (m) => `新增成員到 ${m[1]}`],
  [/^Add guests to (#.+)$/, (m) => `新增訪客到 ${m[1]}`],
  [/^Invite a guest to (#.+)$/, (m) => `邀請訪客加入 ${m[1]}`],
  [/^Share (#.+) with another workspace$/, (m) => `與另一個工作區共用 ${m[1]}`],
  [/^Rename (#.+) here$/, (m) => `在這裡重新命名 ${m[1]}`],
  [/^Renamed to (#.+) here$/, (m) => `在這裡已重新命名為 ${m[1]}`],
  [/^Bookmarks in (#.+)$/, (m) => `${m[1]} 的書籤`],
  [/^Notify everyone in (#.+)$/, (m) => `通知 ${m[1]} 中的所有人`],
  [/^Only admins can notify everyone in (#.+)$/, (m) => `只有管理員可以通知 ${m[1]} 中的所有人`],
  [/^Only admins can post in (#.+)$/, (m) => `只有管理員可以在 ${m[1]} 發文`],
  [/^This is the very beginning of (#.+)$/, (m) => `這是 ${m[1]} 的最開頭`],
  [/^Welcome to (.+)$/, (m) => `歡迎來到 ${m[1]}`],
  [/^Invite people to (.+)$/, (m) => `邀請成員加入 ${m[1]}`],
  [/^You are already in (.+)$/, (m) => `你已在 ${m[1]} 中`],
  [/^You are now a full member of (.+)$/, (m) => `你現在是 ${m[1]} 的正式成員`],
  [/^Thread in (.+) \(message (\d+)\)$/, (m) => `${m[1]} 中的討論串（訊息 ${m[2]}）`],
  [/^Thread in (.+)$/, (m) => `${m[1]} 中的討論串`],
  [/^Also send to (.+)$/, (m) => `同時傳送到 ${m[1]}`],
  [/^Options for (.+)$/, (m) => `${m[1]} 的選項`],
  [/^(.+) options$/, (m) => `${m[1]} 的選項`],
  [/^(.+)\. Workspace menu$/, (m) => `${m[1]}。工作區選單`],
  [/^Remove (.+)\?$/, (m) => `要移除 ${m[1]} 嗎？`],
  [/^Removed (.+)$/, (m) => `已移除 ${m[1]}`],
  [/^Copy (.+)$/, (m) => `複製 ${m[1]}`],
  [/^Open (.+)$/, (m) => `開啟 ${m[1]}`],
  [/^Moved to (.+)$/, (m) => `已移至 ${m[1]}`],
  [/^Move (.+) up$/, (m) => `將 ${m[1]} 上移`],
  [/^Move (.+) down$/, (m) => `將 ${m[1]} 下移`],
  [/^Rename (.+)$/, (m) => `重新命名 ${m[1]}`],
  [/^Muted (.+)$/, (m) => `已將 ${m[1]} 靜音`],
  [/^Unmuted (.+)$/, (m) => `已取消 ${m[1]} 的靜音`],
  [/^(.+) is typing$/, (m) => `${m[1]} 正在輸入`],
  [/^(.+) and (.+) are typing$/, (m) => `${m[1]} 與 ${m[2]} 正在輸入`],
  [/^(.+) is in a huddle$/, (m) => `${m[1]} 正在即時會議中`],
  [/^Notifications: (.+)\. Change$/, (m) => `通知：${t(m[1])}。變更`],
  [/^Notifications paused until (.+)$/, (m) => `通知已暫停至 ${m[1]}`],
  [/^Paused until (.+)$/, (m) => `已暫停至 ${m[1]}`],
  [/^Expires in (\d+) days$/, (m) => `${m[1]} 天後過期`],
  [/^Expires in (\d+) hours?$/, (m) => `${m[1]} 小時後過期`],
  [/^New invite ready, valid for (.+)$/, (m) => `新邀請已準備好，有效期限 ${t(m[1])}`],
  [/^Guest invite ready, valid for (.+)$/, (m) => `訪客邀請已準備好，有效期限 ${t(m[1])}`],
  [/^Share link ready, valid for (.+)$/, (m) => `分享連結已準備好，有效期限 ${t(m[1])}`],
  [/^Up to (\d+) files per message$/, (m) => `每則訊息最多 ${m[1]} 個檔案`],
  [/^Up to (\d+) files, (.+) each$/, (m) => `最多 ${m[1]} 個檔案，每個 ${m[2]}`],
  [/^Messages can be up to (\d+) characters$/, (m) => `訊息最多 ${m[1]} 個字元`],
  [/^Message is (\d+) characters over the (\d+) character limit$/, (m) => `訊息超出 ${m[2]} 字元上限 ${m[1]} 個字元`],
  [/^That link is too long \((\d+) characters at most\)$/, (m) => `該連結太長（最多 ${m[1]} 個字元）`],
  [/^Pick up to (\d+) people for a direct message\.$/, (m) => `為私訊選擇最多 ${m[1]} 人。`],
  [/^Bookmarks \((\d+)\)$/, (m) => `書籤（${m[1]}）`],
  [/^Pinned \((\d+)\)$/, (m) => `已釘選（${m[1]}）`],
  [/^Members \((\d+)\)$/, (m) => `成員（${m[1]}）`],
  [/^Workspaces \((\d+)\)$/, (m) => `工作區（${m[1]}）`],
  [/^Status: (.+)$/, (m) => `狀態：${m[1]}`],
  [/^From (.+)$/, (m) => `來自 ${m[1]}`],
  [/^(.+) is now an admin$/, (m) => `${m[1]} 現在是管理員`],
  [/^(.+) is no longer an admin$/, (m) => `${m[1]} 已不再是管理員`],
  [/^(.+) is now a full member$/, (m) => `${m[1]} 現在是正式成員`],
  [/^Make (.+) a full member\?$/, (m) => `要將 ${m[1]} 設為正式成員嗎？`],
  [/^Search results for “(.+)”$/, (m) => `「${m[1]}」的搜尋結果`],
  [/^No results for “(.+)”$/, (m) => `「${m[1]}」沒有結果`],
  [/^Nothing so far for “(.+)”$/, (m) => `「${m[1]}」目前尚無結果`],
  [/^No files match “(.+)”$/, (m) => `沒有檔案符合「${m[1]}」`],
  [/^No channels match “(.+)”$/, (m) => `沒有頻道符合「${m[1]}」`],
  [/^Nobody matches “(.+)”$/, (m) => `沒有人符合「${m[1]}」`],
  [/^Forget “(.+)”$/, (m) => `忘記「${m[1]}」`],
  [/^Nobody here is called @(.+)$/, (m) => `這裡沒有人叫 @${m[1]}`],
  [/^There is no #(.+) here$/, (m) => `這裡沒有 #${m[1]}`],
  [/^You have no direct messages with @(.+) yet$/, (m) => `你尚未與 @${m[1]} 有私訊`],
  [/^(\d+) conversations? will stop showing as unread\.$/, (m) => `${m[1]} 個對話將不再顯示為未讀。`],
  [/^No (mentions|replies|reminders|reactions) yet$/, (m) => `尚無${{ mentions: "提及", replies: "回覆", reminders: "提醒", reactions: "反應" }[m[1]]}`],
  [/^Could not load (.+)$/, (m) => `無法載入${t(m[1])}`],
  [/^Sends (.+)$/, (m) => `將於 ${m[1]} 傳送`],
  [/^Scheduled, sends (.+)$/, (m) => `已排程，將於 ${m[1]} 傳送`],
  [/^Hosted by (.+)$/, (m) => `由 ${m[1]} 代管`],
  [/^Disconnect (.+)\?$/, (m) => `要中斷與 ${m[1]} 的連線嗎？`],
  [/^Disconnected (.+)$/, (m) => `已中斷與 ${m[1]} 的連線`],
  [/^(.+) details$/, (m) => `${m[1]} 詳細資訊`],
  [/^Play (.+)$/, (m) => `播放 ${m[1]}`],
  [/^Color (.+)$/, (m) => `顏色 ${m[1]}`],
  [/^Search (.+)$/, (m) => `搜尋 ${m[1]}`],
  [/^Manage (.+)$/, (m) => `管理 ${m[1]}`],
  [/^Export (.+)$/, (m) => `匯出 ${m[1]}`],
  [/^Revoke (.+)\?$/, (m) => `要撤銷 ${m[1]} 嗎？`],
  [/^(.+) is ready$/, (m) => `${m[1]} 已準備好`],
  [/^Not an email address: (.+)$/, (m) => `不是電子郵件地址：${m[1]}`],
  [/^Sent (\d+) of (\d+)$/, (m) => `已傳送 ${m[1]} / ${m[2]}`],
  [/^Request failed \((\d+)\)$/, (m) => `請求失敗（${m[1]}）`],
  [/^around (.+) today$/, (m) => `今天 ${m[1]} 左右`],
  [/^around (.+) tomorrow$/, (m) => `明天 ${m[1]} 左右`],
  [/^around (.+) on (.+)$/, (m) => `${m[2]} ${m[1]} 左右`],
];

export function t(text) {
  if (typeof text !== "string" || locale === "en") return text;
  const hit = catalogs[locale][text];
  if (hit) return hit;
  for (const [re, fn] of patterns) {
    const m = text.match(re);
    if (m) return fn(m);
  }
  return text;
}

// 使用者內容與程式碼不翻譯：訊息本文、引用文字、作者名、程式碼區塊。
const SKIP_SELECTOR = ".msg-text, .msg-quote-text, .msg-author, pre, code, [data-no-i18n]";
const ATTRS = ["aria-label", "title", "placeholder"];

function isSkipped(node) {
  const el = node.nodeType === 1 ? node : node.parentElement;
  return !!el?.closest?.(SKIP_SELECTOR);
}

export function observeTranslations(rootNode = document.body) {
  if (locale === "en" || typeof MutationObserver === "undefined" || !rootNode) return null;
  const translateText = (node) => {
    if (isSkipped(node)) return;
    const raw = node.nodeValue;
    if (!raw) return;
    const trimmed = raw.trim();
    if (!trimmed) return;
    const v = t(trimmed);
    if (v !== trimmed) node.nodeValue = raw.replace(trimmed, v);
  };
  const translateAttrs = (node) => {
    if (node.nodeType !== 1 || isSkipped(node)) return;
    for (const a of ATTRS) {
      const v = node.getAttribute?.(a);
      if (v) {
        const nv = t(v.trim());
        if (nv !== v.trim()) node.setAttribute(a, nv);
      }
    }
  };
  const walk = (node) => {
    if (node.nodeType === 3) { translateText(node); return; }
    if (node.nodeType !== 1 || isSkipped(node)) return;
    translateAttrs(node);
    node.childNodes?.forEach(walk);
  };
  // 批次處理 mutation 並在斷開 observer 時套用翻譯：翻譯節點本身
  // 不會再次觸發 observer，大容器屬性變更也不會逐次重走整棵子樹
  // （那會讓首次渲染變成二次方複雜度、頁面看似空白）。
  const pendingAdded = new Set();
  const pendingSelf = new Set();
  let scheduled = false;
  const obs = new MutationObserver((ms) => {
    for (const m of ms) {
      if (m.type === "childList") m.addedNodes.forEach((n) => pendingAdded.add(n));
      else pendingSelf.add(m.target);
    }
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      const added = [...pendingAdded]; pendingAdded.clear();
      const self = [...pendingSelf]; pendingSelf.clear();
      obs.disconnect();
      try {
        for (const n of added) if (n.isConnected) walk(n);
        for (const n of self) {
          if (!n.isConnected) continue;
          if (n.nodeType === 3) translateText(n);
          else if (n.nodeType === 1) translateAttrs(n);
        }
      } finally {
        obs.observe(rootNode, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
      }
    });
  });
  walk(rootNode);
  obs.observe(rootNode, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  return obs;
}
