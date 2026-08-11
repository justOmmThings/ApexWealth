"""
In-Software Interactive Data Sheet / Spreadsheet Grid View.
Renders step-up schedules and complete portfolio financial data in clean tabular format inside software.
Strictly free of emojis, supporting Light and Dark modes.
"""

import customtkinter as ctk
from tkinter import ttk
from src.models.planner_engine import RetirementPlanner
from src.models.portfolio_engine import PortfolioManager


class MasterGridTab(ctk.CTkFrame):
    def __init__(self, parent, **kwargs):
        super().__init__(parent, **kwargs)
        self._init_ui()

    def _init_ui(self):
        self.grid_columnconfigure(0, weight=1)
        self.grid_rowconfigure(2, weight=1)

        # Header Title
        header_frame = ctk.CTkFrame(self, fg_color="transparent")
        header_frame.grid(row=0, column=0, sticky="ew", padx=15, pady=(15, 5))

        lbl_title = ctk.CTkLabel(
            header_frame,
            text="In-App Master Data Sheet & Step-Up Projection Grid",
            font=ctk.CTkFont(size=20, weight="bold")
        )
        lbl_title.pack(side="left", padx=5)

        # Controls & Selector
        ctrl_frame = ctk.CTkFrame(self, fg_color="transparent")
        ctrl_frame.grid(row=1, column=0, sticky="ew", padx=15, pady=5)

        ctk.CTkLabel(ctrl_frame, text="View Grid Table:").pack(side="left", padx=5)
        self.combo_grid = ctk.CTkOptionMenu(
            ctrl_frame,
            values=["30-Year Step-Up Projection Schedule", "Portfolio Holdings & Allocation Grid"],
            command=lambda _: self.refresh_grid()
        )
        self.combo_grid.pack(side="left", padx=5)

        btn_refresh = ctk.CTkButton(
            ctrl_frame,
            text="Refresh Data",
            command=self.refresh_grid,
            font=ctk.CTkFont(weight="bold")
        )
        btn_refresh.pack(side="right", padx=5)

        # Treeview Frame Container
        self.tree_container = ctk.CTkFrame(self)
        self.tree_container.grid(row=2, column=0, sticky="nsew", padx=15, pady=10)
        self.tree_container.grid_columnconfigure(0, weight=1)
        self.tree_container.grid_rowconfigure(0, weight=1)

        self.tree = None
        self.planner = RetirementPlanner()
        self.portfolio = PortfolioManager()

    def update_data(self, planner: RetirementPlanner, portfolio: PortfolioManager):
        self.planner = planner
        self.portfolio = portfolio
        self.refresh_grid()

    def _setup_tree_style(self):
        style = ttk.Style()
        style.theme_use("clam")

        appearance = ctk.get_appearance_mode().lower()
        bg = "#2b2b2b" if appearance == "dark" else "#ffffff"
        fg = "#ffffff" if appearance == "dark" else "#1a1a1a"
        hdr_bg = "#1f538d"
        hdr_fg = "#ffffff"
        field_bg = bg

        style.configure(
            "Treeview",
            background=bg,
            foreground=fg,
            fieldbackground=field_bg,
            rowheight=26,
            font=("Segoe UI", 10)
        )
        style.configure(
            "Treeview.Heading",
            background=hdr_bg,
            foreground=hdr_fg,
            font=("Segoe UI", 10, "bold")
        )
        style.map("Treeview", background=[("selected", "#337ab7")])

    def refresh_grid(self):
        self._setup_tree_style()

        # Destroy old treeview
        for widget in self.tree_container.winfo_children():
            widget.destroy()

        selected_view = self.combo_grid.get()

        if "30-Year Step-Up" in selected_view:
            self._render_schedule_table()
        else:
            self._render_portfolio_table()

    def _render_schedule_table(self):
        cols = ("year", "age", "sip", "annual", "interest", "corpus")
        tree = ttk.Treeview(self.tree_container, columns=cols, show="headings")

        headers = [
            ("year", "Year", 70),
            ("age", "Age", 70),
            ("sip", "Monthly SIP (INR)", 140),
            ("annual", "Annual Investment (INR)", 160),
            ("interest", "Interest Earned (INR)", 160),
            ("corpus", "Year-End Corpus (INR)", 180)
        ]

        for cid, text, width in headers:
            tree.heading(cid, text=text, anchor="center")
            tree.column(cid, width=width, anchor="center")

        schedule = self.planner.get_stepup_schedule()
        for s in schedule:
            tree.insert(
                "",
                "end",
                values=(
                    s["year"],
                    s["age"],
                    f"INR {s['monthly_sip']:,.0f}",
                    f"INR {s['annual_invested']:,.0f}",
                    f"INR {s['interest_earned']:,.0f}",
                    f"INR {s['year_end_corpus']:,.0f}"
                )
            )

        vsb = ttk.Scrollbar(self.tree_container, orient="vertical", command=tree.yview)
        tree.configure(yscrollcommand=vsb.set)
        tree.grid(row=0, column=0, sticky="nsew")
        vsb.grid(row=0, column=1, sticky="ns")

    def _render_portfolio_table(self):
        cols = ("name", "cat", "horizon", "bucket", "alloc", "cagr", "monthly")
        tree = ttk.Treeview(self.tree_container, columns=cols, show="headings")

        headers = [
            ("name", "Holding Name", 200),
            ("cat", "Category", 110),
            ("horizon", "Time Horizon", 130),
            ("bucket", "Bucket Type", 120),
            ("alloc", "Allocation %", 100),
            ("cagr", "Expected CAGR", 110),
            ("monthly", "Monthly SIP (INR)", 140)
        ]

        for cid, text, width in headers:
            tree.heading(cid, text=text, anchor="center")
            tree.column(cid, width=width, anchor="center")

        budget = self.portfolio.total_monthly_budget
        for item in self.portfolio.items:
            amt = item.monthly_amount(budget)
            tree.insert(
                "",
                "end",
                values=(
                    item.name,
                    item.category,
                    item.horizon,
                    item.bucket_type,
                    f"{item.allocation_pct:.1f}%",
                    f"{item.expected_cagr:.1f}%",
                    f"INR {amt:,.0f}"
                )
            )

        vsb = ttk.Scrollbar(self.tree_container, orient="vertical", command=tree.yview)
        tree.configure(yscrollcommand=vsb.set)
        tree.grid(row=0, column=0, sticky="nsew")
        vsb.grid(row=0, column=1, sticky="ns")
