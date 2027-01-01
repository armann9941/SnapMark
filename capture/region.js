(function () {
  if (document.getElementById("__snapmark_region")) return;

  const overlay = document.createElement("div");
  overlay.id = "__snapmark_region";
  overlay.style.cssText = "position:fixed;inset:0;z-index:2147483647;cursor:crosshair;background:rgba(8,9,13,.18);touch-action:none";

  const box = document.createElement("div");
  box.style.cssText = "position:absolute;border:2px solid #9b87ff;background:rgba(155,135,255,.12);display:none;pointer-events:none";
  const label = document.createElement("div");
  label.style.cssText = "position:absolute;left:0;top:-24px;background:#17181d;color:white;font:12px system-ui;padding:4px 7px;border-radius:6px;white-space:nowrap";
  box.append(label);
  overlay.append(box);
  (document.body || document.documentElement).append(overlay);

  let start = null;
  let pointerId = null;

  function cancel() {
    overlay.remove();
    window.removeEventListener("keydown", onKeyDown, true);
  }

  function onKeyDown(event) {
    if (event.key === "Escape") cancel();
  }

  function showError(error) {
    window.alert(error?.message || "Could not capture the selected area.");
  }

  window.addEventListener("keydown", onKeyDown, true);

  overlay.addEventListener("pointerdown", event => {
    if (event.button !== 0 || start) return;
    event.preventDefault();
    pointerId = event.pointerId;
    start = { x: event.clientX, y: event.clientY };
    overlay.setPointerCapture(pointerId);
    box.style.display = "block";
    box.style.left = `${start.x}px`;
    box.style.top = `${start.y}px`;
    box.style.width = "0";
    box.style.height = "0";
  });

  overlay.addEventListener("pointermove", event => {
    if (!start || event.pointerId !== pointerId) return;
    const x = Math.min(start.x, event.clientX);
    const y = Math.min(start.y, event.clientY);
    const width = Math.abs(event.clientX - start.x);
    const height = Math.abs(event.clientY - start.y);
    box.style.left = `${x}px`;
    box.style.top = `${y}px`;
    box.style.width = `${width}px`;
    box.style.height = `${height}px`;
    label.textContent = `${Math.round(width)} × ${Math.round(height)} px`;
  });

  overlay.addEventListener("pointerup", async event => {
    if (!start || event.pointerId !== pointerId) return;
    const left = Math.max(0, Math.min(start.x, event.clientX));
    const top = Math.max(0, Math.min(start.y, event.clientY));
    const right = Math.min(window.innerWidth, Math.max(start.x, event.clientX));
    const bottom = Math.min(window.innerHeight, Math.max(start.y, event.clientY));
    const width = right - left;
    const height = bottom - top;
    cancel();

    if (width < 2 || height < 2) return;

    try {
      const context = await chrome.runtime.sendMessage({ type: "GET_CAPTURE_CONTEXT" });
      if (!context || context.windowId == null) throw new Error("Could not identify the active browser window.");
      const captured = await chrome.runtime.sendMessage({
        type: "CAPTURE_VISIBLE",
        windowId: context.windowId
      });
      if (!captured || captured.error || !captured.dataUrl) {
        throw new Error(captured?.error || "Could not capture the selected area.");
      }

      const opened = await chrome.runtime.sendMessage({
        type: "OPEN_EDITOR",
        data: {
          mode: "region",
          dataUrl: captured.dataUrl,
          rect: { x: left, y: top, width, height },
          viewport: { width: window.innerWidth, height: window.innerHeight }
        }
      });
      if (!opened || opened.error) throw new Error(opened?.error || "Could not open the editor.");
    } catch (error) {
      showError(error);
    }
  });

  overlay.addEventListener("pointercancel", () => {
    start = null;
    pointerId = null;
    box.style.display = "none";
  });
})();
