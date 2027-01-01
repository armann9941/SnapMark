(function () {
  if (window.__snapmarkFullPage) return;
  window.__snapmarkFullPage = true;

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type !== "SNAPMARK_FULL_CAPTURE") return;

    (async () => {
      const original = { x: window.scrollX, y: window.scrollY };
      const root = document.documentElement;
      const pageWidth = root.scrollWidth;
      const pageHeight = root.scrollHeight;
      const viewportHeight = window.innerHeight;
      const sections = [];

      try {
        document.querySelectorAll('img[loading="lazy"]').forEach(image => {
          image.loading = "eager";
        });

        const step = Math.max(1, Math.floor(viewportHeight * 0.82));
        for (let y = 0; y < pageHeight; y += step) {
          window.scrollTo(0, y);
          await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          await new Promise(resolve => setTimeout(resolve, 550));

          const result = await chrome.runtime.sendMessage({
            type: "CAPTURE_VISIBLE",
            windowId: message.windowId
          });
          if (!result || result.error || !result.dataUrl) {
            throw new Error(result?.error || "Could not capture this part of the page.");
          }

          sections.push({
            dataUrl: result.dataUrl,
            x: window.scrollX,
            y: window.scrollY,
            viewportWidth: window.innerWidth,
            viewportHeight
          });
          if (sections.length >= 80 && y + step < pageHeight) {
            throw new Error("Page is too large to capture safely.");
          }
        }

        const opened = await chrome.runtime.sendMessage({
          type: "OPEN_EDITOR",
          data: {
            mode: "full",
            sections,
            pageWidth,
            pageHeight,
            viewportHeight
          }
        });
        if (!opened || opened.error) throw new Error(opened?.error || "Could not open the editor.");
        sendResponse({ ok: true });
      } catch (error) {
        const messageText = error.message || "Full-page capture failed.";
        sendResponse({ error: messageText });
        window.alert(messageText);
      } finally {
        window.scrollTo(original.x, original.y);
      }
    })();

    return true;
  });
})();
