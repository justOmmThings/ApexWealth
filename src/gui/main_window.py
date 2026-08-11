"""
Main CustomTkinter Window for Stock Market & Financial Planner.
Manages navigation, theme switching (Light/Dark), tab frame routing, and data sync.
Strictly free of emojis.
"""

import customtkinter as ctk
from src.config import APP_NAME, APP_VERSION, DEFAULT_APPEARANCE_MODE, DEFAULT_COLOR_THEME
from src.gui.tabs.tab_retirement import RetirementTab
from src.gui.tabs.tab_portfolio import PortfolioTab
from src.gui.tabs.tab_analytics import AnalyticsTab
from src.gui.tabs.tab_master_grid import MasterGridTab


class MainWindow(ctk.CTk):
    def __init__(self):
        super().__init__()

        # Configure Window
        self.title(f"{APP_NAME} v{APP_VERSION}")
        self.geometry("1200x750")
        self.minsize(1000, 650)

        # Set default appearance mode and color theme
        ctk.set_appearance_mode(DEFAULT_APPEARANCE_MODE)
        ctk.set_default_color_theme(DEFAULT_COLOR_THEME)

        # Configure Grid (Sidebar + Content Area)
        self.grid_columnconfigure(1, weight=1)
        self.grid_rowconfigure(0, weight=1)

        self._build_sidebar()
        self._build_content_area()

        # Show default tab
        self.select_tab("retirement")

    def _build_sidebar(self):
        self.sidebar_frame = ctk.CTkFrame(self, width=220, corner_radius=0)
        self.sidebar_frame.grid(row=0, column=0, sticky="nsew")
        self.sidebar_frame.grid_rowconfigure(6, weight=1)

        # App Logo / Header
        lbl_logo = ctk.CTkLabel(
            self.sidebar_frame,
            text=APP_NAME,
            font=ctk.CTkFont(size=15, weight="bold")
        )
        lbl_logo.grid(row=0, column=0, padx=20, pady=(20, 20))

        # Navigation Buttons
        self.btn_nav_retire = ctk.CTkButton(
            self.sidebar_frame,
            text="Goal & Retirement Planner",
            command=lambda: self.select_tab("retirement"),
            anchor="w"
        )
        self.btn_nav_retire.grid(row=1, column=0, padx=15, pady=8, sticky="ew")

        self.btn_nav_portfolio = ctk.CTkButton(
            self.sidebar_frame,
            text="Asset Allocation & Portfolio",
            command=lambda: self.select_tab("portfolio"),
            anchor="w"
        )
        self.btn_nav_portfolio.grid(row=2, column=0, padx=15, pady=8, sticky="ew")

        self.btn_nav_analytics = ctk.CTkButton(
            self.sidebar_frame,
            text="Analytics & Charts",
            command=lambda: self.select_tab("analytics"),
            anchor="w"
        )
        self.btn_nav_analytics.grid(row=3, column=0, padx=15, pady=8, sticky="ew")

        self.btn_nav_grid = ctk.CTkButton(
            self.sidebar_frame,
            text="Master In-App Data Grid",
            command=lambda: self.select_tab("grid"),
            anchor="w"
        )
        self.btn_nav_grid.grid(row=4, column=0, padx=15, pady=8, sticky="ew")

        # Appearance & Theme Controls
        lbl_appearance = ctk.CTkLabel(self.sidebar_frame, text="Appearance Mode:", anchor="w")
        lbl_appearance.grid(row=7, column=0, padx=20, pady=(10, 0), sticky="w")

        self.opt_appearance = ctk.CTkOptionMenu(
            self.sidebar_frame,
            values=["Dark", "Light", "System"],
            command=self.change_appearance_mode
        )
        self.opt_appearance.set(DEFAULT_APPEARANCE_MODE)
        self.opt_appearance.grid(row=8, column=0, padx=15, pady=(5, 20), sticky="ew")

    def _build_content_area(self):
        self.content_frame = ctk.CTkFrame(self, fg_color="transparent")
        self.content_frame.grid(row=0, column=1, sticky="nsew", padx=10, pady=10)
        self.content_frame.grid_columnconfigure(0, weight=1)
        self.content_frame.grid_rowconfigure(0, weight=1)

        # Tab Views Initialization
        self.tab_retirement = RetirementTab(self.content_frame)
        self.tab_portfolio = PortfolioTab(self.content_frame)
        self.tab_analytics = AnalyticsTab(self.content_frame)
        self.tab_grid = MasterGridTab(self.content_frame)

        self.tabs = {
            "retirement": (self.tab_retirement, self.btn_nav_retire),
            "portfolio": (self.tab_portfolio, self.btn_nav_portfolio),
            "analytics": (self.tab_analytics, self.btn_nav_analytics),
            "grid": (self.tab_grid, self.btn_nav_grid)
        }

    def select_tab(self, tab_key: str):
        # Hide all tab frames
        for k, (frame, btn) in self.tabs.items():
            frame.grid_forget()
            btn.configure(fg_color=["#3A3D40", "#1F538D"] if k != tab_key else ["#1F538D", "#14375E"])

        # Show selected tab
        selected_frame, selected_btn = self.tabs[tab_key]
        selected_frame.grid(row=0, column=0, sticky="nsew")

        # Sync data across tabs when switching
        planner = self.tab_retirement.get_planner_instance()
        portfolio = self.tab_portfolio.manager

        if tab_key == "analytics":
            self.tab_analytics.update_charts(planner, portfolio)
        elif tab_key == "grid":
            self.tab_grid.update_data(planner, portfolio)

    def change_appearance_mode(self, mode: str):
        ctk.set_appearance_mode(mode)
        # Update analytics charts colors dynamically on theme toggle
        planner = self.tab_retirement.get_planner_instance()
        portfolio = self.tab_portfolio.manager
        self.tab_analytics.update_charts(planner, portfolio)
        self.tab_grid.refresh_grid()
