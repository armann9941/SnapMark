# SnapMark 2.0

SnapMark is a local-first Manifest V3 screenshot capture, annotation, editing, and productivity extension.

## Features
- Visible-area, full-page, region, and delayed capture
- Editable canvas annotations: selection, crop, pen, arrow, rectangle, ellipse, text, highlight, blur, redaction, markers, and callouts
- Undo/redo, selection, layering, zoom, copy, autosave, PNG/JPEG/WebP export, sizing, backgrounds, and device presets
- IndexedDB projects and screenshot library
- Screenshot folders, search, sorting, duplication, recently deleted workflow, and batch ZIP export
- Settings, theme, keyboard shortcuts, tutorials, before/after comparison, palette extraction, and local OCR when supported

## Browser limitations
- Chrome's `captureVisibleTab` API does not include the OS mouse cursor. SnapMark exposes the cursor preference and clearly keeps cursor capture at the browser-API limitation.
- Full-page capture scrolls and captures viewport sections, then stitches them locally. Fixed/sticky sections and changing lazy-loaded content may repeat or differ.
- Local OCR uses Chrome's optional experimental `TextDetector` API; if it is unavailable, SnapMark reports that limitation and sends no data externally.

## Install locally
1. Download and unzip the SnapMark ZIP.
2. Open `chrome://extensions`.
3. Enable **Developer mode**.
4. Choose **Load unpacked**.
5. Select the extracted `SnapMark` folder.
6. Open a normal webpage and click the SnapMark toolbar icon.

## Privacy
Screenshots and history are stored locally in Chrome. No remote server or analytics is used.

## Permissions
Uses `activeTab`, `tabs`, `storage`, `downloads`, `clipboardWrite`, and `scripting`.

## Manual test checklist
1. Load the unpacked extension and open the popup.
2. Capture a normal HTTPS or HTTP page and verify that the editor opens.
3. Full-page capture a long page, then confirm the stitched dimensions and restore of the original scroll position.
4. Use region capture and verify that resizing the selection and cropping it works.
5. Add and move pen, arrow, shape, text, blur, redaction, marker, and callout objects.
6. Verify undo/redo, delete, layering, save, and project restoration.
7. Export PNG, JPEG, and WebP and open each file.
8. Verify duplicate, folder, search, sorting, ZIP batch export, and recovery actions.
9. Test tutorial export and before/after comparison.
10. Test palette extraction and OCR status on the browser build.
