# ⚡ ScrollUp Pro - Windows Desktop Companion (Glass & Rounded Edition)

A luxury, **translucent rounded floating glass widget** (no sharp rectangle box) engineered for frontend developers and power users to automatically scroll **any** window (Chrome, Edge, Adobe Acrobat, VS Code, Photos) to the top or bottom!

---

## 🌟 Modern Rounded Glass Features:
1. **Curved Rounded Window (No Rectangle)**: Physical Win32 GDI rounded window region (28px radius) plus Windows 11 DWM rounded corner integration.
2. **Translucent Frosted Glass**: Configurable 92% glass transparency with an inline toggle button (`👓 92%` / `100%`).
3. **Proper Mouse Interactions**:
   - `cursor="hand2"` on every button, input, pill, and control.
   - `cursor="fleur"` on titlebar drag area.
   - **Live Mouse Cursor & Target Tracker**: Displays live mouse coordinates `(X: 1420, Y: 830)` and the active application title under your cursor in real time!
4. **🔍 Search Word & Stop + Next / Next / Next**:
   - Type any keyword (e.g. `docker`, `architecture`, `optimization`).
   - Click **`Find & Stop`** (or hit <kbd>Enter</kbd>) to halt at the first match in the target app.
   - Click **`Next ❯`** to cycle smoothly through subsequent occurrences!
5. **Segmented Speed Control Pills**: Modern `[ Normal (1x) ]`, `[ Fast (3x) ]`, `[ Turbo (7x) ]` button pills.
6. **Zero External Dependencies**: Python `tkinter` + Win32 `ctypes` only.

---

## 🚀 How to Run
Double-click `run.bat` or execute in terminal:
```powershell
python scrollup_companion.py
```

### Controls:
- **Click & Drag**: Drag the rounded top bar to position the widget anywhere.
- **Hover**: Move your cursor over any window (ChatGPT, PDF, etc.) — coordinates and window titles update live!
- **▲ Auto to Top**: Smooth/turbo climb to top.
- **▼ Auto to Bottom**: Smooth/turbo scroll to bottom.
- **🔍 Word Search**: Search keyword and cycle through matches with <kbd>Enter</kbd> or **`Next ❯`**.
- **Hotkeys**:
  - <kbd>Space</kbd>: Start / Pause
  - <kbd>Esc</kbd>: Stop immediately
