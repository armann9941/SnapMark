chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "CAPTURE_VISIBLE") {
    const callback = dataUrl => {
      if (chrome.runtime.lastError) sendResponse({ error: chrome.runtime.lastError.message });
      else sendResponse({ dataUrl });
    };
    if (message.windowId == null) chrome.tabs.captureVisibleTab({ format: "png" }, callback);
    else chrome.tabs.captureVisibleTab(message.windowId, { format: "png" }, callback);
    return true;
  }

  if (message.type === "OPEN_EDITOR") {
    chrome.storage.local.set({ snapmarkPending: message.data }, () => {
      if (chrome.runtime.lastError) {
        sendResponse({ error: chrome.runtime.lastError.message });
        return;
      }
      chrome.tabs.create({ url: chrome.runtime.getURL("editor/editor.html") }, () => {
        if (chrome.runtime.lastError) sendResponse({ error: chrome.runtime.lastError.message });
        else sendResponse({ ok: true });
      });
    });
    return true;
  }

  if (message.type === "INJECT_CAPTURE_SCRIPT") {
    if (!Number.isInteger(message.tabId) || !["full", "region"].includes(message.kind)) {
      sendResponse({ error: "Invalid capture request." });
      return;
    }
    const file = message.kind === "full" ? "capture/fullpage.js" : "capture/region.js";
    chrome.scripting.executeScript({ target: { tabId: message.tabId }, files: [file] }).then(() => {
      sendResponse({ ok: true });
    }).catch(error => sendResponse({ error: error.message }));
    return true;
  }

  if (message.type === "GET_CAPTURE_CONTEXT") {
    sendResponse({ windowId: sender.tab?.windowId, tabId: sender.tab?.id });
    return true;
  }
});