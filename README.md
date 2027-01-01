# ✦ SnapMark 2.0

<p align="center">
  <img src="assets/screenshots/capture-dashboard.png" width="420" alt="SnapMark Capture Dashboard" />
</p>

<h3 align="center">Capture your screen. Shape your ideas.</h3>

<p align="center">
  A complete screenshot capture, annotation and editing studio — right inside your browser.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/VERSION-2.0-8B6CFF?style=flat-square" />
  <img src="https://img.shields.io/badge/PLATFORM-CHROME-8B6CFF?style=flat-square&logo=googlechrome&logoColor=white" />
  <img src="https://img.shields.io/badge/MANIFEST-V3-8B6CFF?style=flat-square" />
  <img src="https://img.shields.io/badge/PRIVACY-LOCAL--FIRST-16A085?style=flat-square" />
  <img src="https://img.shields.io/badge/ANALYTICS-NONE-16A085?style=flat-square" />
</p>

---

## ◈ About SnapMark

SnapMark is a feature-rich, local-first Chrome extension designed to make capturing, editing and managing screenshots effortless.

It brings together powerful screenshot capture modes, an interactive annotation workspace, image editing tools and an integrated screenshot library into one unified experience.

Whether you're documenting workflows, creating tutorials, highlighting important information or organizing visual references, SnapMark provides everything you need without depending on external servers.

**One extension. One workspace. Complete screenshot control.**

---

## ◈ Interface Showcase

A look inside the SnapMark experience.

### 01 — Quick Capture Dashboard

Choose how you want to capture your screen with an intuitive, streamlined interface.

<p align="center">
  <img src="assets/screenshots/capture-dashboard.png" width="100%" alt="SnapMark Quick Capture Dashboard" />
</p>

### 02 — Screenshot Editing Studio

A comprehensive editing workspace with an interactive canvas, precision controls and a flexible editing environment.

<p align="center">
  <img src="assets/screenshots/editor.png" width="100%" alt="SnapMark Screenshot Editing Studio" />
</p>

### 03 — Advanced Annotation Workspace

Highlight details, add explanations and create visual emphasis using a versatile collection of annotation tools.

<p align="center">
  <img src="assets/screenshots/editor-annotations.png" width="100%" alt="SnapMark Advanced Annotation Workspace" />
</p>

### 04 — Screenshot Library & Management

Keep your captured screenshots organized with dedicated folders, search, sorting and project management.

<p align="center">
  <img src="assets/screenshots/library.png" width="100%" alt="SnapMark Screenshot Library" />
</p>

### 05 — Settings & Preferences

Customize the experience with appearance controls, export preferences and privacy-related settings.

<p align="center">
  <img src="assets/screenshots/settings.png" width="100%" alt="SnapMark Settings and Preferences" />
</p>

---

## ◈ Features & Capabilities

### 01. Capture Without Limits

Multiple capture modes designed for different browsing and documentation workflows.

- **Visible Area** — Capture the currently visible browser viewport.
- **Full Page** — Capture and stitch entire webpages locally.
- **Select Area** — Capture a specific region of a webpage.
- **Delayed Capture** — Schedule a capture with configurable timing.

### 02. A Complete Annotation Studio

Transform screenshots into clear, informative visual content using an interactive editing canvas.

**Annotation toolkit**

| Tool | Function |
|---|---|
| Select | Select and manipulate objects |
| Crop | Trim screenshot dimensions |
| Pen | Freehand drawing |
| Arrow | Directional annotations |
| Rectangle | Rectangular highlighting |
| Ellipse | Circular highlighting |
| Text | Add text and explanations |
| Highlight | Emphasize important areas |
| Blur | Obscure sensitive content |
| Redact | Conceal confidential information |
| Marker | Add numbered markers |
| Callout | Create explanatory callouts |

**Editing controls**

- Undo and redo history.
- Object selection and manipulation.
- Layer ordering and positioning.
- Zoom controls.
- Clipboard integration.
- Automatic project saving.
- Custom backgrounds.
- Image sizing and device presets.
- Before-and-after comparison.

### 03. Intelligent Screenshot Management

A dedicated library for organizing and maintaining screenshot collections.

- IndexedDB-powered project storage.
- Centralized screenshot library.
- Custom folders and collections.
- Search and sorting functionality.
- Screenshot and project duplication.
- Recently deleted management.
- Screenshot recovery workflow.
- Batch ZIP export.

### 04. Flexible Export System

Export your work in formats suited to different requirements.

| Format | Purpose |
|---|---|
| PNG | Lossless image quality |
| JPEG | Compressed image output |
| WebP | Modern, efficient image format |
| ZIP | Batch screenshot downloads |

Additional export capabilities include custom dimensions, device presets, background customization and clipboard copying.

### 05. Built-in Productivity Tools

Additional utilities that extend the screenshot workflow.

- Customizable keyboard shortcuts.
- Built-in interactive tutorials.
- Color palette extraction.
- Local OCR when supported.
- Before-and-after image comparison.
- Theme and appearance customization.

---

## ◈ Privacy by Design

SnapMark follows a local-first architecture. Your screenshots and projects remain stored within your browser rather than being uploaded to an external service.

| Privacy principle | Implementation |
|---|---|
| Local storage | Screenshots and projects stored locally |
| No remote uploads | No external screenshot transmission |
| No analytics | No tracking or analytics services |
| Local processing | Browser-based screenshot and image operations |
| No account required | No external account dependency |

**Your screenshots belong to you. Your data stays on your device.**

---

## ◈ Browser Limitations

Some functionality is subject to Chrome's browser API restrictions.

**Cursor Capture**

Chrome's `captureVisibleTab` API does not include the operating system mouse cursor. SnapMark exposes a cursor preference, but actual cursor capture remains limited by the browser API.

**Full-Page Capture**

Full-page screenshots are generated by capturing viewport sections and stitching them locally. Fixed or sticky elements and dynamically loaded content may repeat or differ between sections.

**Local OCR**

OCR uses Chrome's optional experimental `TextDetector` API. If unavailable, SnapMark reports the limitation without transmitting screenshot content externally.

---

## ◈ Installation

SnapMark can be installed locally using Chrome's built-in extension management interface.

**Step 01 — Download**

Download the SnapMark ZIP archive and extract it.

**Step 02 — Open Extensions**

Navigate to:

```text
chrome://extensions
```

**Step 03 — Enable Developer Mode**

Enable the Developer mode toggle in the top-right corner.

**Step 04 — Load SnapMark**

Click **Load unpacked** and select the extracted `SnapMark` directory.

**Step 05 — Launch**

Open a standard HTTP or HTTPS webpage and click the SnapMark icon in your Chrome toolbar.

You're ready to capture, annotate and create.

---

## ◈ Technology Stack

Built using modern browser technologies and native Chrome extension capabilities.

| Technology | Role |
|---|---|
| Chrome Manifest V3 | Extension architecture |
| Chrome Extension APIs | Browser integration |
| IndexedDB | Local project and screenshot storage |
| Chrome Storage | Settings and preferences |
| HTML Canvas | Image editing and annotations |
| TextDetector API | Optional local OCR |
| PNG / JPEG / WebP | Image export |
| ZIP | Batch export |

### Required Permissions

| Permission | Purpose |
|---|---|
| `activeTab` | Access the active tab |
| `tabs` | Browser tab interaction |
| `storage` | Extension preferences |
| `downloads` | File and archive exports |
| `clipboardWrite` | Clipboard functionality |
| `scripting` | Required script execution |

---

## ◈ Project Structure

```text
SnapMark/
│
├── assets/
│   └── screenshots/
│       ├── capture-dashboard.png
│       ├── editor.png
│       ├── editor-annotations.png
│       ├── library.png
│       └── settings.png
│
├── manifest.json
├── popup/
├── editor/
├── background/
│
└── README.md
```

---

## ◈ The Philosophy

SnapMark is built around three principles:

**Simplicity**

A clean and intuitive workspace that makes screenshot workflows effortless.

**Precision**

A versatile collection of capture, annotation and editing tools for creating meaningful visual content.

**Privacy**

A local-first experience that keeps your screenshots and project data under your control.

---

<p align="center">
  <img src="assets/screenshots/capture-dashboard.png" width="72" alt="SnapMark logo and interface" />
</p>

<h2 align="center">SnapMark 2.0</h2>

<p align="center">
  <strong>Capture better. Create clearly. Stay organized.</strong>
</p>

<p align="center">
  <sub>Designed for productivity. Built for privacy.</sub>
</p>
