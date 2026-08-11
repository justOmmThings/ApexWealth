"""
Analytics & Interactive Visualizations Tab built with CustomTkinter and Matplotlib.
Displays growth projections, interest accumulation, and asset allocation pie charts in software.
Strictly free of emojis, supporting Light and Dark modes.
"""

import customtkinter as ctk
import matplotlib
matplotlib.use("TkAgg")
from matplotlib.backends.backend_tkagg import FigureCanvasTkAgg
import matplotlib.pyplot as plt
from src.models.planner_engine import RetirementPlanner
from src.models.portfolio_engine import PortfolioManager


class AnalyticsTab(ctk.CTkFrame):
    def __init__(self, parent, **kwargs):
        super().__init__(parent, **kwargs)
        self._init_ui()

    def _init_ui(self):
        self.grid_columnconfigure(0, weight=1)
        self.grid_columnconfigure(1, weight=1)
        self.grid_rowconfigure(1, weight=1)

        # Header Title
        header_frame = ctk.CTkFrame(self, fg_color="transparent")
        header_frame.grid(row=0, column=0, columnspan=2, sticky="ew", padx=15, pady=(15, 5))

        lbl_title = ctk.CTkLabel(
            header_frame,
            text="Financial Analytics & Projection Charts",
            font=ctk.CTkFont(size=20, weight="bold")
        )
        lbl_title.pack(side="left", padx=5)

        btn_refresh = ctk.CTkButton(
            header_frame,
            text="Refresh Charts",
            command=self.update_charts,
            font=ctk.CTkFont(weight="bold")
        )
        btn_refresh.pack(side="right", padx=5)

        # Chart Container Frames
        self.frame_left_chart = ctk.CTkFrame(self)
        self.frame_left_chart.grid(row=1, column=0, sticky="nsew", padx=10, pady=10)

        self.frame_right_chart = ctk.CTkFrame(self)
        self.frame_right_chart.grid(row=1, column=1, sticky="nsew", padx=10, pady=10)

        self.canvas_left = None
        self.canvas_right = None

    def update_charts(self, planner: RetirementPlanner = None, portfolio: PortfolioManager = None):
        if planner is None:
            planner = RetirementPlanner()
        if portfolio is None:
            portfolio = PortfolioManager()

        # Determine current theme colors
        appearance = ctk.get_appearance_mode().lower()
        bg_color = "#2b2b2b" if appearance == "dark" else "#f0f2f5"
        fg_color = "#ffffff" if appearance == "dark" else "#1a1a1a"
        grid_color = "#444444" if appearance == "dark" else "#d1d5db"

        # Chart 1: 30-Year Step-Up Growth Curve
        schedule = planner.get_stepup_schedule()
        years = [s["year"] for s in schedule]
        invested = [sum(s["annual_invested"] for s in schedule[:i+1]) for i in range(len(schedule))]
        corpus = [s["year-end_corpus"] if "year-end_corpus" in s else s["year_end_corpus"] for s in schedule]

        fig1, ax1 = plt.subplots(figsize=(5.5, 4.2), facecolor=bg_color)
        ax1.set_facecolor(bg_color)

        if years:
            ax1.plot(years, [c / 1e5 for c in corpus], label="Total Corpus (Lakhs)", color="#2FA572", linewidth=2.5)
            ax1.plot(years, [inv / 1e5 for inv in invested], label="Invested Capital (Lakhs)", color="#337AB7", linewidth=2, linestyle="--")
            ax1.fill_between(years, [inv / 1e5 for inv in invested], [c / 1e5 for c in corpus], color="#2FA572", alpha=0.15)

        ax1.set_title("30-Year Step-Up Compounding Growth", color=fg_color, fontsize=12, fontweight="bold", pad=10)
        ax1.set_xlabel("Years", color=fg_color, fontsize=9)
        ax1.set_ylabel("Value (INR Lakhs)", color=fg_color, fontsize=9)
        ax1.tick_params(colors=fg_color, labelsize=8)
        ax1.grid(True, linestyle=":", alpha=0.5, color=grid_color)
        ax1.legend(facecolor=bg_color, edgecolor=fg_color, labelcolor=fg_color, fontsize=8)
        fig1.tight_layout()

        # Render Left Canvas
        if self.canvas_left:
            self.canvas_left.get_tk_widget().destroy()
        self.canvas_left = FigureCanvasTkAgg(fig1, master=self.frame_left_chart)
        self.canvas_left.draw()
        self.canvas_left.get_tk_widget().pack(fill="both", expand=True, padx=5, pady=5)
        plt.close(fig1)

        # Chart 2: Asset Allocation Donut Chart
        breakdown = portfolio.get_bucket_breakdown()
        labels = [k for k, v in breakdown.items() if v > 0]
        sizes = [v for k, v in breakdown.items() if v > 0]
        colors_list = ["#1F538D", "#2FA572", "#D9534F", "#F0AD4E"]

        fig2, ax2 = plt.subplots(figsize=(5.5, 4.2), facecolor=bg_color)
        ax2.set_facecolor(bg_color)

        if sizes:
            wedges, texts, autotexts = ax2.pie(
                sizes,
                labels=labels,
                autopct="%1.1f%%",
                startangle=140,
                colors=colors_list[:len(sizes)],
                textprops=dict(color=fg_color, fontsize=8),
                wedgeprops=dict(width=0.4, edgecolor=bg_color)
            )
            for at in autotexts:
                at.set_color("white")
                at.set_weight("bold")
        else:
            ax2.text(0.5, 0.5, "No Allocation Data", color=fg_color, ha="center", va="center")

        ax2.set_title("Core vs Satellite Portfolio Allocation", color=fg_color, fontsize=12, fontweight="bold", pad=10)
        fig2.tight_layout()

        # Render Right Canvas
        if self.canvas_right:
            self.canvas_right.get_tk_widget().destroy()
        self.canvas_right = FigureCanvasTkAgg(fig2, master=self.frame_right_chart)
        self.canvas_right.draw()
        self.canvas_right.get_tk_widget().pack(fill="both", expand=True, padx=5, pady=5)
        plt.close(fig2)
