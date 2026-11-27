# 🚀 ScrollUp & ScrollDown Everywhere (move-to-top)

An end-to-end suite designed to solve the frustrating problem of navigating long chats (such as **ChatGPT**, Claude), multi-page **PDFs**, and infinite feeds where you need to quickly reach either the **very top (Message #1)** or return to the **very bottom (Latest Response)**.

ScrollUp provides **Smart Bidirectional Auto-Climb**, automatically scrolling upward through lazy-loaded older messages, or scrolling downward back to the latest prompt and footer.

---

## 🌟 Features
1. **Dynamic Upward & Downward Flow**:
   - Climb up through historical lazy-loaded ChatGPT messages until Genesis Message #1 is reached.
   - Jump or smooth-scroll right back to the bottom when ready to prompt or read the newest output.
2. **Deep Container Autodetection**: Automatically discovers nested scrollbars (`overflow-y: auto`) used by ChatGPT, Claude, and PDF viewers.
3. **Four Seamless Integrations**:
   - **Interactive Web App** (Next.js 14 App Router)
   - **Universal 1-Click Bookmarklet** (Chrome, Edge, Safari, Firefox)
   - **Pre-built Browser Extension** (Manifest V3 with `Alt + Up` and `Alt + Down` shortcuts)
   - **Windows Desktop Companion** (Zero-dependency Python floating pill for Adobe Acrobat, Edge, Chrome, Photos, and any native app)

---

## 🛠️ Usage Modes

### 1. 🌐 Interactive Next.js Web Application
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to test:
- **ChatGPT Simulator**: 60+ back-and-forth messages with dynamic upward history loading simulation, instant top/bottom, and auto-climb controls.
- **PDF Document Viewer**: 12-page technical document viewer with instant navigation between Page 1 and Page 12.
- **Infinite Image Gallery**: High-res vertical feed with scroll metrics and directional auto-scroll.

---

### 2. 🔖 Universal 1-Click Bookmarklet
Works across **Google Chrome, Microsoft Edge, Brave, Safari, and Firefox**.
1. Open the web app at [http://localhost:3000](http://localhost:3000) and go to the **Universal Bookmarklet** tab.
2. Drag the green **"🚀 Drag Me to Bookmarks Bar"** button to your browser bookmarks bar (press `Ctrl + Shift + B` to show the bar).
3. On [ChatGPT](https://chatgpt.com), Claude, or any PDF/webpage, click the bookmark:
   - **▲ Top**: Instant jump to top
   - **⚡ Auto Up**: Auto-climb up through lazy-loaded history
   - **▼ Bottom**: Instant jump to bottom
   - **⚡ Auto Down**: Auto-scroll back down to latest response

---

### 3. 🧩 Chrome & Microsoft Edge Browser Extension
Pre-built in `public/extension/`.
1. Go to `chrome://extensions` or `edge://extensions`.
2. Enable **Developer mode**.
3. Click **"Load unpacked"** and select:
   `c:\Users\saura\Desktop\Practice\move-to-top\public\extension`
4. Keyboard shortcuts:
   - **`Alt + Up`**: Auto-climb to Top
   - **`Alt + Down`**: Auto-scroll to Bottom

---

### 4. 💻 Windows Desktop Utility (Any Native App)
A standalone, zero-dependency Python utility for Windows native apps (Adobe Acrobat Reader, Edge, Chrome, Windows Photos, Word, etc.).
- Run by double-clicking:
  ```
  desktop-companion\run.bat
  ```
  Or run:
  ```powershell
  python desktop-companion/scrollup_companion.py
  ```
- An always-on-top pill appears on your desktop.
- Hover your mouse over any app and click:
  - **▲ Auto to Top** (or press <kbd>Space</kbd>)
  - **▼ Auto to Bottom**
  - **■ Stop** (or press <kbd>Esc</kbd>)

---

## 📁 Project Structure
```
move-to-top/
├── desktop-companion/
│   ├── scrollup_companion.py   # Windows native floating scroller (Tkinter + ctypes)
│   ├── run.bat                 # 1-click launcher for Windows
│   └── README.md
├── public/
│   └── extension/              # Manifest V3 Chrome & Edge Extension
│       ├── manifest.json
│       ├── content.js          # Injected into ChatGPT, PDFs, all tabs
│       ├── styles.css
│       ├── popup.html
│       └── popup.js
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx            # Main dashboard & switcher
│   │   └── globals.css
│   ├── components/
│   │   ├── Header.tsx
│   │   ├── ChatGPTDemo.tsx     # ChatGPT simulator with dynamic lazy loading
│   │   ├── PDFDemo.tsx         # Multi-page PDF document viewer
│   │   ├── ImageGalleryDemo.tsx# Tall image feed scroller
│   │   ├── BookmarkletCard.tsx # Universal 1-click drag-to-bar bookmarklet
│   │   ├── ExtensionCard.tsx   # Chrome/Edge extension installer guide
│   │   └── DesktopCompanionCard.tsx # Windows desktop companion guide
│   └── lib/
│       ├── scroll-engine.ts    # Bidirectional smart climb & autodetection engine
│       └── bookmarklet-code.ts # Bookmarklet script generator
├── package.json
└── tailwind.config.js
```
