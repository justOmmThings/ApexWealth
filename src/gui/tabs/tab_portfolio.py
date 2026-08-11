"""
Asset Allocation & Portfolio Building Tab built with CustomTkinter.
Displays portfolio holdings, risk profile, core/satellite breakdown in software.
Strictly free of emojis, supporting Light and Dark modes.
"""

import customtkinter as ctk
from tkinter import messagebox, ttk
from src.config import DEFAULTS, COLORS
from src.models.portfolio_engine import PortfolioManager, PortfolioItem


class PortfolioTab(ctk.CTkFrame):
    def __init__(self, parent, **kwargs):
        super().__init__(parent, **kwargs)
        self.manager = PortfolioManager()
        self._init_ui()
        self.recalculate()

    def _init_ui(self):
        self.grid_columnconfigure(0, weight=1)
        self.grid_columnconfigure(1, weight=1)
        self.grid_rowconfigure(1, weight=1)

        # Header Title
        header_frame = ctk.CTkFrame(self, fg_color="transparent")
        header_frame.grid(row=0, column=0, columnspan=2, sticky="ew", padx=15, pady=(15, 5))

        lbl_title = ctk.CTkLabel(
            header_frame,
            text="Asset Allocation & Portfolio Manager",
            font=ctk.CTkFont(size=20, weight="bold")
        )
        lbl_title.pack(side="left", padx=5)

        # Left Column: Portfolio Settings & Fund Creator
        left_scroll = ctk.CTkScrollableFrame(self, label_text="Portfolio Configuration")
        left_scroll.grid(row=1, column=0, sticky="nsew", padx=10, pady=10)
        left_scroll.grid_columnconfigure(1, weight=1)

        ctk.CTkLabel(left_scroll, text="Monthly Investment Budget (INR):").grid(row=0, column=0, sticky="w", padx=10, pady=8)
        self.entry_budget = ctk.CTkEntry(left_scroll)
        self.entry_budget.insert(0, "25000")
        self.entry_budget.grid(row=0, column=1, sticky="ew", padx=10, pady=8)

        ctk.CTkLabel(left_scroll, text="Risk Profile:").grid(row=1, column=0, sticky="w", padx=10, pady=8)
        self.combo_risk = ctk.CTkOptionMenu(left_scroll, values=["Conservative", "Moderate", "Aggressive"])
        self.combo_risk.set("Moderate")
        self.combo_risk.grid(row=1, column=1, sticky="ew", padx=10, pady=8)

        ctk.CTkLabel(left_scroll, text="Risk-Free Rate (%):").grid(row=2, column=0, sticky="w", padx=10, pady=8)
        self.entry_rf = ctk.CTkEntry(left_scroll)
        self.entry_rf.insert(0, str(DEFAULTS["risk_free_rate"]))
        self.entry_rf.grid(row=2, column=1, sticky="ew", padx=10, pady=8)

        btn_update = ctk.CTkButton(
            left_scroll,
            text="Update Portfolio Budget",
            command=self.recalculate,
            font=ctk.CTkFont(weight="bold")
        )
        btn_update.grid(row=3, column=0, columnspan=2, sticky="ew", padx=10, pady=12)

        # Holdings Add Section
        lbl_add = ctk.CTkLabel(left_scroll, text="Add Fund / Stock Holding", font=ctk.CTkFont(size=14, weight="bold"))
        lbl_add.grid(row=4, column=0, columnspan=2, sticky="w", padx=10, pady=(15, 5))

        self.entry_h_name = ctk.CTkEntry(left_scroll, placeholder_text="Holding Name (e.g. Parag Parikh Flexi Cap)")
        self.entry_h_name.grid(row=5, column=0, columnspan=2, sticky="ew", padx=10, pady=4)

        ctk.CTkLabel(left_scroll, text="Category:").grid(row=6, column=0, sticky="w", padx=10, pady=4)
        self.combo_cat = ctk.CTkOptionMenu(left_scroll, values=["Index", "Flexi Cap", "Mid Cap", "Small Cap", "Direct Stock", "Debt/Liquid", "Gold"])
        self.combo_cat.set("Flexi Cap")
        self.combo_cat.grid(row=6, column=1, sticky="ew", padx=10, pady=4)

        ctk.CTkLabel(left_scroll, text="Time Horizon:").grid(row=7, column=0, sticky="w", padx=10, pady=4)
        self.combo_horizon = ctk.CTkOptionMenu(left_scroll, values=["Short-Term (<3 yrs)", "Medium-Term (3-5 yrs)", "Long-Term (>5 yrs)"])
        self.combo_horizon.set("Long-Term (>5 yrs)")
        self.combo_horizon.grid(row=7, column=1, sticky="ew", padx=10, pady=4)

        ctk.CTkLabel(left_scroll, text="Bucket Type:").grid(row=8, column=0, sticky="w", padx=10, pady=4)
        self.combo_bucket = ctk.CTkOptionMenu(left_scroll, values=["Core (70%)", "Satellite (30%)", "Debt/Preservation"])
        self.combo_bucket.set("Core (70%)")
        self.combo_bucket.grid(row=8, column=1, sticky="ew", padx=10, pady=4)

        ctk.CTkLabel(left_scroll, text="Allocation (%):").grid(row=9, column=0, sticky="w", padx=10, pady=4)
        self.entry_alloc = ctk.CTkEntry(left_scroll, placeholder_text="e.g. 25.0")
        self.entry_alloc.grid(row=9, column=1, sticky="ew", padx=10, pady=4)

        ctk.CTkLabel(left_scroll, text="Expected CAGR (%):").grid(row=10, column=0, sticky="w", padx=10, pady=4)
        self.entry_cagr = ctk.CTkEntry(left_scroll, placeholder_text="e.g. 14.0")
        self.entry_cagr.grid(row=10, column=1, sticky="ew", padx=10, pady=4)

        btn_add_item = ctk.CTkButton(
            left_scroll,
            text="+ Add to Portfolio",
            command=self.add_holding,
            fg_color="#337AB7",
            hover_color="#286090"
        )
        btn_add_item.grid(row=11, column=0, columnspan=2, sticky="ew", padx=10, pady=12)

        # Right Column: Live In-App Holdings Table & Metrics
        right_container = ctk.CTkFrame(self)
        right_container.grid(row=1, column=1, sticky="nsew", padx=10, pady=10)
        right_container.grid_columnconfigure(0, weight=1)
        right_container.grid_rowconfigure(2, weight=1)

        # Summary Cards
        summary_frame = ctk.CTkFrame(right_container, fg_color="transparent")
        summary_frame.grid(row=0, column=0, sticky="ew", padx=10, pady=5)
        summary_frame.grid_columnconfigure((0, 1, 2), weight=1)

        self.card_cagr = self._create_mini_card(summary_frame, 0, "Weighted Return", "0.0% CAGR", is_accent=True)
        self.card_sharpe = self._create_mini_card(summary_frame, 1, "Sharpe Ratio", "0.00")
        self.card_alloc = self._create_mini_card(summary_frame, 2, "Total Allocation", "0.0%")

        lbl_holdings = ctk.CTkLabel(right_container, text="In-Software Portfolio Holdings Table", font=ctk.CTkFont(size=14, weight="bold"))
        lbl_holdings.grid(row=1, column=0, sticky="w", padx=10, pady=(10, 5))

        # In-App Holdings List Frame
        self.holdings_scroll = ctk.CTkScrollableFrame(right_container)
        self.holdings_scroll.grid(row=2, column=0, sticky="nsew", padx=10, pady=5)
        self.holdings_scroll.grid_columnconfigure(0, weight=1)

    def _create_mini_card(self, parent, col: int, title: str, initial_val: str, is_accent=False):
        f = ctk.CTkFrame(parent)
        if is_accent:
            f.configure(fg_color=("#DCFCE7", "#065F46"))
        f.grid(row=0, column=col, sticky="ew", padx=5, pady=5)

        lbl_t = ctk.CTkLabel(f, text=title, font=ctk.CTkFont(size=11))
        lbl_t.pack(anchor="w", padx=8, pady=(6, 2))

        lbl_v = ctk.CTkLabel(f, text=initial_val, font=ctk.CTkFont(size=15, weight="bold"))
        lbl_v.pack(anchor="w", padx=8, pady=(2, 6))
        return lbl_v

    def add_holding(self):
        try:
            name = self.entry_h_name.get().strip()
            cat = self.combo_cat.get()
            horizon = self.combo_horizon.get()
            bucket = self.combo_bucket.get()
            alloc = float(self.entry_alloc.get())
            cagr = float(self.entry_cagr.get())

            if not name:
                messagebox.showerror("Error", "Please enter holding name.")
                return

            self.manager.items.append(PortfolioItem(name, cat, horizon, bucket, alloc, cagr))
            self.entry_h_name.delete(0, "end")
            self.entry_alloc.delete(0, "end")
            self.entry_cagr.delete(0, "end")
            self.recalculate()
        except ValueError:
            messagebox.showerror("Error", "Please enter valid numeric values for allocation and CAGR.")

    def remove_holding(self, index: int):
        if 0 <= index < len(self.manager.items):
            self.manager.items.pop(index)
            self.recalculate()

    def render_holdings_table(self):
        for widget in self.holdings_scroll.winfo_children():
            widget.destroy()

        if not self.manager.items:
            ctk.CTkLabel(self.holdings_scroll, text="No portfolio holdings added.", text_color="gray").pack(pady=15)
            return

        budget = self.manager.total_monthly_budget

        for idx, item in enumerate(self.manager.items):
            row_frame = ctk.CTkFrame(self.holdings_scroll)
            row_frame.pack(fill="x", padx=4, pady=4)
            row_frame.grid_columnconfigure(0, weight=1)

            amt = item.monthly_amount(budget)
            info_text = f"{item.name}\nCat: {item.category} | Horizon: {item.horizon} | {item.bucket_type}"
            cagr_text = f"Alloc: {item.allocation_pct:.1f}%  |  CAGR: {item.expected_cagr:.1f}%\nMonthly SIP: INR {amt:,.0f}"

            lbl_info = ctk.CTkLabel(row_frame, text=info_text, font=ctk.CTkFont(size=11, weight="bold"), anchor="w", justify="left")
            lbl_info.grid(row=0, column=0, sticky="w", padx=10, pady=6)

            lbl_cagr = ctk.CTkLabel(row_frame, text=cagr_text, font=ctk.CTkFont(size=11), anchor="e", justify="right")
            lbl_cagr.grid(row=0, column=1, sticky="e", padx=10, pady=6)

            btn_del = ctk.CTkButton(
                row_frame,
                text="Remove",
                width=60,
                height=24,
                fg_color="#D9534F",
                hover_color="#C9302C",
                command=lambda i=idx: self.remove_holding(i)
            )
            btn_del.grid(row=0, column=2, sticky="e", padx=8, pady=6)

    def recalculate(self):
        try:
            self.manager.total_monthly_budget = float(self.entry_budget.get())
            self.manager.risk_profile = self.combo_risk.get()
            self.manager.risk_free_rate = float(self.entry_rf.get())
        except ValueError:
            pass

        report = self.manager.get_summary_report()
        self.card_cagr.configure(text=f"{report['weighted_expected_cagr']:.1f}% CAGR")
        self.card_sharpe.configure(text=f"{report['estimated_sharpe_ratio']:.2f}")
        self.card_alloc.configure(text=f"{report['total_allocation_pct']:.1f}%")

        self.render_holdings_table()
