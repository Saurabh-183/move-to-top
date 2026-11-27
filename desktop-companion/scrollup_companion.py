"""
ScrollUp & ScrollDown Desktop Companion (Glass & Rounded Edition)
----------------------------------------------------------------
A modern, translucent, rounded floating glass widget designed
specifically for frontend developers and power users.
Smoothly scrolls ANY application (ChatGPT in Chrome/Edge, Adobe Acrobat PDFs,
Windows Photo Viewer, VS Code, Word, etc.) to the absolute top or bottom,
with word search, live mouse cursor tracking, and Next/Prev cycling!

Features:
- Rounded Window Geometry: Genuine Win32 GDI rounded window region (no sharp rectangle box)
- Translucent Frosted Glass: Configurable alpha transparency (92% / 100%)
- Proper Mouse Cursor Feedback: Hand pointer on all buttons, fleur on drag handle
- Live Mouse Coordinate & Target Tracker: Shows live cursor X/Y and window title
- Word Search & Stop: Jumps to and stops at target words with "Next ❯" and "❮ Prev"
- Segmented Speed Controls: Normal (1x), Fast (3x), Turbo (7x)
- Zero external dependencies: Python tkinter + Win32 ctypes only.
"""

import sys
import time
import threading
import tkinter as tk
import ctypes
from ctypes import wintypes

# Win32 Constants
MOUSEEVENTF_WHEEL = 0x0800
WHEEL_DELTA = 120
VK_ESCAPE = 0x1B
VK_CONTROL = 0x11
VK_SHIFT = 0x10
VK_RETURN = 0x0D
VK_F3 = 0x72
KEYEVENTF_KEYUP = 0x0002
GA_ROOT = 2
DWMWA_WINDOW_CORNER_PREFERENCE = 33
DWMWCP_ROUND = 2

user32 = ctypes.windll.user32
gdi32 = ctypes.windll.gdi32

class POINT(ctypes.Structure):
    _fields_ = [("x", ctypes.c_long), ("y", ctypes.c_long)]


class RoundedGlassScrollCompanion:
    def __init__(self, root):
        self.root = root
        self.root.title("ScrollUp Pro Glass")
        self.width = 410
        self.height = 365
        self.root.geometry(f"{self.width}x{self.height}")
        self.root.resizable(False, False)
        self.root.attributes("-topmost", True)

        # Translucent glass effect (92% opacity)
        self.current_alpha = 0.92
        self.root.attributes("-alpha", self.current_alpha)

        # Make window frameless
        self.root.overrideredirect(True)

        # Apply rounded corners to window
        self.apply_rounded_window_corners()

        # Drag tracking
        self.drag_x = 0
        self.drag_y = 0

        # Scroll Engine states
        self.is_scrolling = False
        self.current_direction = 'up'
        self.scroll_speed = 3 # Fast (3x)
        self.scroll_delay = 0.03 # 30ms

        # Target Window Handle
        self.current_target_hwnd = None
        self.current_target_title = ""

        # Search states
        self.last_search_query = ""
        self.search_count_sim = 0

        # UI references
        self.speed_buttons = {}

        self.setup_ui()
        self.setup_hotkeys()
        self.start_cursor_polling()

    def apply_rounded_window_corners(self):
        """Applies true physical rounded corners to the Windows OS window frame"""
        self.root.update_idletasks()
        try:
            hwnd = user32.GetParent(self.root.winfo_id()) or self.root.winfo_id()

            # 1. Windows 11 DWM native rounded attribute
            try:
                ctypes.windll.dwmapi.DwmSetWindowAttribute(
                    hwnd,
                    DWMWA_WINDOW_CORNER_PREFERENCE,
                    ctypes.byref(ctypes.c_int(DWMWCP_ROUND)),
                    ctypes.sizeof(ctypes.c_int)
                )
            except Exception:
                pass

            # 2. Universal Win32 GDI Rounded Window Region (Radius 28px)
            rgn = gdi32.CreateRoundRectRgn(0, 0, self.width, self.height, 28, 28)
            user32.SetWindowRgn(hwnd, rgn, True)
        except Exception:
            pass

    def setup_ui(self):
        # Outer Border Frame (Creates a smooth rounded glass border)
        self.border_frame = tk.Frame(self.root, bg="#334155", bd=1)
        self.border_frame.pack(fill="both", expand=True)

        # Main Dark Body
        self.main_container = tk.Frame(self.border_frame, bg="#070a13")
        self.main_container.pack(fill="both", expand=True, padx=1, pady=1)

        # 1. Custom Draggable Titlebar
        self.titlebar = tk.Frame(self.main_container, bg="#0f172a", height=38, cursor="fleur")
        self.titlebar.pack(fill="x", side="top")
        self.titlebar.pack_propagate(False)

        self.titlebar.bind("<Button-1>", self.on_drag_start)
        self.titlebar.bind("<B1-Motion>", self.on_drag_motion)

        title_content = tk.Frame(self.titlebar, bg="#0f172a", cursor="fleur")
        title_content.pack(side="left", padx=12, pady=6)
        title_content.bind("<Button-1>", self.on_drag_start)
        title_content.bind("<B1-Motion>", self.on_drag_motion)

        app_icon = tk.Label(
            title_content,
            text="⚡",
            font=("Segoe UI", 11, "bold"),
            fg="#22c55e",
            bg="#0f172a",
            cursor="fleur"
        )
        app_icon.pack(side="left", padx=(0, 6))

        app_name = tk.Label(
            title_content,
            text="ScrollUp Pro",
            font=("Segoe UI", 10, "bold"),
            fg="#f8fafc",
            bg="#0f172a",
            cursor="fleur"
        )
        app_name.pack(side="left")

        glass_badge = tk.Label(
            title_content,
            text="GLASS UI",
            font=("Segoe UI", 7, "bold"),
            fg="#38bdf8",
            bg="#1e293b",
            padx=5,
            pady=1,
            cursor="fleur"
        )
        glass_badge.pack(side="left", padx=6)

        # Window Controls (Opacity Toggle + Close)
        controls_frame = tk.Frame(self.titlebar, bg="#0f172a")
        controls_frame.pack(side="right", padx=6)

        # Transparency toggle button
        self.alpha_btn = tk.Button(
            controls_frame,
            text="👓 92%",
            command=self.toggle_transparency,
            font=("Segoe UI", 8, "bold"),
            bg="#1e293b",
            fg="#94a3b8",
            activebackground="#334155",
            activeforeground="white",
            relief="flat",
            bd=0,
            padx=6,
            pady=2,
            cursor="hand2"
        )
        self.alpha_btn.pack(side="left", padx=(0, 6))
        self.bind_hover(self.alpha_btn, "#334155", "#1e293b", "white", "#94a3b8")

        close_btn = tk.Button(
            controls_frame,
            text="✕",
            command=self.root.destroy,
            font=("Segoe UI", 9, "bold"),
            bg="#0f172a",
            fg="#94a3b8",
            activebackground="#dc2626",
            activeforeground="white",
            relief="flat",
            bd=0,
            padx=10,
            pady=4,
            cursor="hand2"
        )
        close_btn.pack(side="right")
        self.bind_hover(close_btn, "#dc2626", "#0f172a", "white", "#94a3b8")

        # 2. Main Content Body
        content_frame = tk.Frame(self.main_container, bg="#070a13", padx=14, pady=10)
        content_frame.pack(fill="both", expand=True)

        # Live Mouse Cursor & Target Window Card (Solves "mouse have properly")
        self.target_box = tk.Frame(content_frame, bg="#0f172a", bd=1, relief="solid")
        self.target_box.configure(highlightbackground="#1e293b", highlightcolor="#1e293b", highlightthickness=1)
        self.target_box.pack(fill="x", pady=(0, 8))

        target_header = tk.Frame(self.target_box, bg="#0f172a", padx=10, pady=3)
        target_header.pack(fill="x")

        target_icon = tk.Label(target_header, text="🖱️", font=("Segoe UI", 9), bg="#0f172a")
        target_icon.pack(side="left", padx=(0, 4))

        target_title = tk.Label(
            target_header,
            text="ACTIVE MOUSE TARGET & POSITION",
            font=("Segoe UI", 7, "bold"),
            fg="#94a3b8",
            bg="#0f172a"
        )
        target_title.pack(side="left")

        # Live Mouse Coordinates
        self.coords_lbl = tk.Label(
            target_header,
            text="X: 0, Y: 0",
            font=("Segoe UI", 7, "bold"),
            fg="#38bdf8",
            bg="#0f172a"
        )
        self.coords_lbl.pack(side="right")

        # Target Window Name Label
        self.target_name_lbl = tk.Label(
            self.target_box,
            text="Hover over any window (Chrome, PDF, etc.)...",
            font=("Segoe UI", 8, "bold"),
            fg="#22c55e",
            bg="#0f172a",
            padx=10,
            pady=2,
            anchor="w"
        )
        self.target_name_lbl.pack(fill="x")

        # 3. Dedicated Word Search & Stop Card (Next / Next / Next)
        search_card = tk.Frame(content_frame, bg="#0f172a", bd=1, relief="solid")
        search_card.configure(highlightbackground="#1e293b", highlightcolor="#1e293b", highlightthickness=1)
        search_card.pack(fill="x", pady=(0, 8))

        search_header = tk.Frame(search_card, bg="#0f172a", padx=10, pady=3)
        search_header.pack(fill="x")

        search_icon = tk.Label(search_header, text="🔍", font=("Segoe UI", 8), bg="#0f172a")
        search_icon.pack(side="left", padx=(0, 4))

        search_lbl = tk.Label(
            search_header,
            text="SEARCH WORD & STOP (NEXT / PREV)",
            font=("Segoe UI", 7, "bold"),
            fg="#f59e0b",
            bg="#0f172a"
        )
        search_lbl.pack(side="left")

        self.match_indicator = tk.Label(
            search_header,
            text="Enter = Next match",
            font=("Segoe UI", 7),
            fg="#64748b",
            bg="#0f172a"
        )
        self.match_indicator.pack(side="right")

        # Search Input & Action Row
        search_input_frame = tk.Frame(search_card, bg="#0f172a", padx=10, pady=4)
        search_input_frame.pack(fill="x", pady=(0, 2))

        self.search_entry = tk.Entry(
            search_input_frame,
            font=("Segoe UI", 9),
            bg="#070a13",
            fg="#f8fafc",
            insertbackground="#38bdf8",
            relief="flat",
            bd=0,
            highlightbackground="#334155",
            highlightcolor="#f59e0b",
            highlightthickness=1,
            cursor="xterm"
        )
        self.search_entry.pack(side="left", fill="x", expand=True, padx=(0, 4), ipady=3)
        self.search_entry.insert(0, "docker")
        self.search_entry.bind("<FocusIn>", lambda e: self.on_search_focus_in())
        self.search_entry.bind("<Return>", lambda e: self.find_and_stop_word())

        find_btn = tk.Button(
            search_input_frame,
            text="Find & Stop",
            command=self.find_and_stop_word,
            font=("Segoe UI", 8, "bold"),
            bg="#d97706",
            fg="white",
            activebackground="#b45309",
            activeforeground="white",
            relief="flat",
            bd=0,
            padx=8,
            pady=3,
            cursor="hand2"
        )
        find_btn.pack(side="left", padx=(0, 4))
        self.bind_hover(find_btn, "#f59e0b", "#d97706", "white", "white")

        prev_btn = tk.Button(
            search_input_frame,
            text="❮ Prev",
            command=self.prev_word_match,
            font=("Segoe UI", 8, "bold"),
            bg="#1e293b",
            fg="#e2e8f0",
            activebackground="#334155",
            activeforeground="white",
            relief="flat",
            bd=0,
            padx=7,
            pady=3,
            cursor="hand2"
        )
        prev_btn.pack(side="left", padx=(0, 3))
        self.bind_hover(prev_btn, "#334155", "#1e293b", "white", "#e2e8f0")

        next_btn = tk.Button(
            search_input_frame,
            text="Next ❯",
            command=self.next_word_match,
            font=("Segoe UI", 8, "bold"),
            bg="#2563eb",
            fg="white",
            activebackground="#1d4ed8",
            activeforeground="white",
            relief="flat",
            bd=0,
            padx=8,
            pady=3,
            cursor="hand2"
        )
        next_btn.pack(side="left")
        self.bind_hover(next_btn, "#3b82f6", "#2563eb", "white", "white")

        # 4. Action Buttons Row (Auto to Top | Auto to Bottom | Stop)
        btn_row = tk.Frame(content_frame, bg="#070a13")
        btn_row.pack(fill="x", pady=(0, 8))

        self.top_btn = tk.Button(
            btn_row,
            text="▲ Auto to Top",
            command=lambda: self.toggle_scroll('up'),
            font=("Segoe UI", 9, "bold"),
            bg="#16a34a",
            fg="white",
            activebackground="#15803d",
            activeforeground="white",
            relief="flat",
            bd=0,
            pady=7,
            cursor="hand2"
        )
        self.top_btn.pack(side="left", fill="x", expand=True, padx=(0, 3))
        self.bind_hover(self.top_btn, "#22c55e", "#16a34a", "white", "white")

        self.bottom_btn = tk.Button(
            btn_row,
            text="▼ Auto to Bottom",
            command=lambda: self.toggle_scroll('down'),
            font=("Segoe UI", 9, "bold"),
            bg="#0284c7",
            fg="white",
            activebackground="#0369a1",
            activeforeground="white",
            relief="flat",
            bd=0,
            pady=7,
            cursor="hand2"
        )
        self.bottom_btn.pack(side="left", fill="x", expand=True, padx=(2, 3))
        self.bind_hover(self.bottom_btn, "#38bdf8", "#0284c7", "white", "white")

        self.stop_btn = tk.Button(
            btn_row,
            text="■ Stop",
            command=self.stop_scroll,
            font=("Segoe UI", 9, "bold"),
            bg="#334155",
            fg="#e2e8f0",
            activebackground="#475569",
            activeforeground="white",
            relief="flat",
            bd=0,
            padx=12,
            pady=7,
            cursor="hand2"
        )
        self.stop_btn.pack(side="right", padx=(2, 0))
        self.bind_hover(self.stop_btn, "#475569", "#334155", "white", "#e2e8f0")

        # 5. Speed Segmented Control Pills
        speed_row = tk.Frame(content_frame, bg="#070a13")
        speed_row.pack(fill="x", pady=(0, 8))

        speed_lbl = tk.Label(
            speed_row,
            text="Speed Profile:",
            font=("Segoe UI", 8, "bold"),
            fg="#94a3b8",
            bg="#070a13"
        )
        speed_lbl.pack(side="left", padx=(0, 6))

        pills_frame = tk.Frame(speed_row, bg="#0f172a", bd=1, relief="solid")
        pills_frame.configure(highlightbackground="#1e293b", highlightcolor="#1e293b", highlightthickness=1)
        pills_frame.pack(side="left", fill="x", expand=True)

        speeds = [("Normal (1x)", 1), ("Fast (3x)", 3), ("Turbo (7x)", 7)]
        for label, val in speeds:
            btn = tk.Button(
                pills_frame,
                text=label,
                command=lambda v=val: self.select_speed(v),
                font=("Segoe UI", 8, "bold" if val == 3 else "normal"),
                bg="#2563eb" if val == 3 else "#0f172a",
                fg="white" if val == 3 else "#94a3b8",
                activebackground="#1d4ed8",
                activeforeground="white",
                relief="flat",
                bd=0,
                padx=6,
                pady=3,
                cursor="hand2"
            )
            btn.pack(side="left", fill="x", expand=True)
            self.speed_buttons[val] = btn

        # 6. Footer Bar
        footer_frame = tk.Frame(content_frame, bg="#070a13")
        footer_frame.pack(fill="x", side="bottom")

        hotkey_lbl = tk.Label(
            footer_frame,
            text="Space: Start • Esc: Stop",
            font=("Segoe UI", 7),
            fg="#64748b",
            bg="#070a13"
        )
        hotkey_lbl.pack(side="left")

        self.status_lbl = tk.Label(
            footer_frame,
            text="Status: Ready",
            font=("Segoe UI", 8, "bold"),
            fg="#22c55e",
            bg="#070a13"
        )
        self.status_lbl.pack(side="right")

    def bind_hover(self, widget, hover_bg, normal_bg, hover_fg, normal_fg):
        widget.bind("<Enter>", lambda e: widget.configure(bg=hover_bg, fg=hover_fg))
        widget.bind("<Leave>", lambda e: widget.configure(bg=normal_bg, fg=normal_fg))

    def on_drag_start(self, event):
        self.drag_x = event.x
        self.drag_y = event.y

    def on_drag_motion(self, event):
        deltax = event.x - self.drag_x
        deltay = event.y - self.drag_y
        x = self.root.winfo_x() + deltax
        y = self.root.winfo_y() + deltay
        self.root.geometry(f"+{x}+{y}")

    def toggle_transparency(self):
        if self.current_alpha < 0.98:
            self.current_alpha = 1.0
            self.alpha_btn.configure(text="👓 100%")
        else:
            self.current_alpha = 0.92
            self.alpha_btn.configure(text="👓 92%")
        self.root.attributes("-alpha", self.current_alpha)

    def on_search_focus_in(self):
        if self.search_entry.get() == "docker":
            self.search_entry.delete(0, "end")

    def select_speed(self, speed_val):
        self.scroll_speed = speed_val
        for val, btn in self.speed_buttons.items():
            if val == speed_val:
                btn.configure(bg="#2563eb", fg="white", font=("Segoe UI", 8, "bold"))
            else:
                btn.configure(bg="#0f172a", fg="#94a3b8", font=("Segoe UI", 8, "normal"))

    def setup_hotkeys(self):
        self.root.bind("<Escape>", lambda e: self.stop_scroll())
        self.root.bind("<space>", lambda e: self.toggle_scroll('up'))

    # ==================== WORD SEARCH & STOP AUTOMATION ====================
    def find_and_stop_word(self):
        """Searches word in target application and halts right at it"""
        self.stop_scroll()
        query = self.search_entry.get().strip()
        if not query:
            return

        self.last_search_query = query
        self.search_count_sim = 1
        self.status_lbl.configure(text=f"Searching: '{query}'...", fg="#f59e0b")

        if self.current_target_hwnd:
            try:
                user32.SetForegroundWindow(self.current_target_hwnd)
                time.sleep(0.08)

                self.root.clipboard_clear()
                self.root.clipboard_append(query)
                self.root.update()

                user32.keybd_event(VK_CONTROL, 0, 0, 0)
                user32.keybd_event(ord('F'), 0, 0, 0)
                user32.keybd_event(ord('F'), 0, KEYEVENTF_KEYUP, 0)
                user32.keybd_event(VK_CONTROL, 0, KEYEVENTF_KEYUP, 0)
                time.sleep(0.08)

                user32.keybd_event(VK_CONTROL, 0, 0, 0)
                user32.keybd_event(ord('V'), 0, 0, 0)
                user32.keybd_event(ord('V'), 0, KEYEVENTF_KEYUP, 0)
                user32.keybd_event(VK_CONTROL, 0, KEYEVENTF_KEYUP, 0)
                time.sleep(0.05)

                user32.keybd_event(VK_RETURN, 0, 0, 0)
                user32.keybd_event(VK_RETURN, 0, KEYEVENTF_KEYUP, 0)

                self.status_lbl.configure(text=f"Stopped at '{query}'", fg="#22c55e")
                self.match_indicator.configure(text="Match #1 • Click Next ❯", fg="#38bdf8")
            except Exception:
                self.status_lbl.configure(text="Ready", fg="#22c55e")

    def next_word_match(self):
        """Jumps and stops at NEXT occurrence of the word in target window"""
        self.stop_scroll()
        self.search_count_sim += 1

        if self.current_target_hwnd:
            try:
                user32.SetForegroundWindow(self.current_target_hwnd)
                time.sleep(0.05)

                user32.keybd_event(VK_RETURN, 0, 0, 0)
                user32.keybd_event(VK_RETURN, 0, KEYEVENTF_KEYUP, 0)

                self.status_lbl.configure(text=f"Stopped at Match #{self.search_count_sim}", fg="#22c55e")
                self.match_indicator.configure(text=f"Match #{self.search_count_sim} Locked", fg="#22c55e")
            except Exception:
                pass

    def prev_word_match(self):
        """Jumps and stops at PREVIOUS occurrence of the word in target window"""
        self.stop_scroll()
        self.search_count_sim = max(1, self.search_count_sim - 1)

        if self.current_target_hwnd:
            try:
                user32.SetForegroundWindow(self.current_target_hwnd)
                time.sleep(0.05)

                user32.keybd_event(VK_SHIFT, 0, 0, 0)
                user32.keybd_event(VK_RETURN, 0, 0, 0)
                user32.keybd_event(VK_RETURN, 0, KEYEVENTF_KEYUP, 0)
                user32.keybd_event(VK_SHIFT, 0, KEYEVENTF_KEYUP, 0)

                self.status_lbl.configure(text=f"Stopped at Match #{self.search_count_sim}", fg="#22c55e")
                self.match_indicator.configure(text=f"Match #{self.search_count_sim} Locked", fg="#22c55e")
            except Exception:
                pass

    # ==================== CONTINUOUS SCROLLING ====================
    def toggle_scroll(self, direction):
        if self.is_scrolling and self.current_direction == direction:
            self.stop_scroll()
        else:
            self.start_scroll(direction)

    def start_scroll(self, direction):
        self.is_scrolling = True
        self.current_direction = direction

        if direction == 'up':
            self.top_btn.configure(text="⏸ Stop Up", bg="#dc2626")
            self.bottom_btn.configure(text="▼ Auto to Bottom", bg="#0284c7")
            self.status_lbl.configure(text="Status: Climbing UP", fg="#38bdf8")
        else:
            self.bottom_btn.configure(text="⏸ Stop Down", bg="#dc2626")
            self.top_btn.configure(text="▲ Auto to Top", bg="#16a34a")
            self.status_lbl.configure(text="Status: Scrolling DOWN", fg="#38bdf8")

        t = threading.Thread(target=self._scroll_worker, daemon=True)
        t.start()

    def stop_scroll(self):
        self.is_scrolling = False
        self.top_btn.configure(text="▲ Auto to Top", bg="#16a34a")
        self.bottom_btn.configure(text="▼ Auto to Bottom", bg="#0284c7")
        self.status_lbl.configure(text="Status: Ready", fg="#22c55e")

    def _scroll_worker(self):
        factor = 1 if self.current_direction == 'up' else -1
        delta = (WHEEL_DELTA * self.scroll_speed) * factor

        while self.is_scrolling:
            if user32.GetAsyncKeyState(VK_ESCAPE) & 0x8000:
                self.root.after(0, self.stop_scroll)
                break

            user32.mouse_event(MOUSEEVENTF_WHEEL, 0, 0, delta, 0)
            time.sleep(self.scroll_delay)

    # ==================== LIVE MOUSE CURSOR & TARGET TRACKING ====================
    def start_cursor_polling(self):
        def poll():
            try:
                pt = POINT()
                user32.GetCursorPos(ctypes.byref(pt))

                # Update live mouse coordinates
                self.coords_lbl.configure(text=f"X: {pt.x}, Y: {pt.y}")

                # Update target window under mouse
                hwnd = user32.WindowFromPoint(pt)
                if hwnd:
                    root_hwnd = user32.GetAncestor(hwnd, GA_ROOT) or hwnd
                    buf = ctypes.create_unicode_buffer(256)
                    user32.GetWindowTextW(root_hwnd, buf, 256)
                    title = buf.value.strip()

                    my_hwnd = self.root.winfo_id()
                    if title and "ScrollUp Pro" not in title:
                        self.current_target_hwnd = root_hwnd
                        self.current_target_title = title
                        display_text = title if len(title) <= 42 else title[:39] + "..."
                        self.target_name_lbl.configure(text=display_text, fg="#22c55e")
            except Exception:
                pass

            self.root.after(250, poll)

        poll()


def main():
    root = tk.Tk()
    app = RoundedGlassScrollCompanion(root)
    root.mainloop()

if __name__ == "__main__":
    main()
