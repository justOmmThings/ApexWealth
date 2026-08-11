"""
Retirement & Goal Planner Tab view built with CustomTkinter.
Strictly free of emojis, supporting Light and Dark modes.
"""

import customtkinter as ctk
from tkinter import messagebox, filedialog
import os
from src.config import DEFAULTS
from src.models.planner_engine import RetirementPlanner, GoalItem
from src.excel.excel_builder import ExcelExporter


class RetirementTab(ctk.CTkFrame):
    def __init__(self, parent, **kwargs):
        super().__init__(parent, **kwargs)
        self.goals_list = [
            GoalItem("Child Higher Education", 1500000, 15, 7.0),
            GoalItem("Child Marriage", 2000000, 20, 7.0)
        ]
        self._init_ui()
        self.recalculate()

    def _init_ui(self):
        # Configure Grid layout
        self.grid_columnconfigure(0, weight=1)
        self.grid_columnconfigure(1, weight=1)
        self.grid_rowconfigure(1, weight=1)

        # Title Header
        header_frame = ctk.CTkFrame(self, fg_color="transparent")
        header_frame.grid(row=0, column=0, columnspan=2, sticky="ew", padx=15, pady=(15, 5))
        
        lbl_title = ctk.CTkLabel(
            header_frame,
            text="Goal & Retirement Financial Planner",
            font=ctk.CTkFont(size=20, weight="bold")
        )
        lbl_title.pack(side="left", padx=5)

        btn_export = ctk.CTkButton(
            header_frame,
            text="Export to Excel",
            command=self.export_excel,
            fg_color="#2FA572",
            hover_color="#1E7E53",
            font=ctk.CTkFont(weight="bold")
        )
        btn_export.pack(side="right", padx=5)

        # Scrollable container for left inputs and goals
        left_scroll = ctk.CTkScrollableFrame(self, label_text="Input Profile & Parameters")
        left_scroll.grid(row=1, column=0, sticky="nsew", padx=10, pady=10)
        left_scroll.grid_columnconfigure(1, weight=1)

        # Input fields mapping
        self.entries = {}
        fields = [
            ("Current Age (Years)", "current_age", DEFAULTS["current_age"]),
            ("Target Retirement Age (Years)", "retirement_age", DEFAULTS["retirement_age"]),
            ("Life Expectancy (Years)", "life_expectancy", DEFAULTS["life_expectancy"]),
            ("Current Monthly Expense (INR)", "monthly_expense", DEFAULTS["monthly_expense"]),
            ("Inflation Rate (%)", "inflation_rate", DEFAULTS["inflation_rate"]),
            ("Post-Retirement Return (%)", "post_retirement_return", DEFAULTS["post_retirement_return"]),
            ("Investment CAGR (%)", "investment_cagr", DEFAULTS["investment_cagr"]),
            ("Annual Step-Up (%)", "stepup_percentage", DEFAULTS["stepup_percentage"]),
            ("Emergency Fund (Months)", "emergency_fund_months", DEFAULTS["emergency_fund_months"])
        ]

        r = 0
        for label_text, key, default_val in fields:
            lbl = ctk.CTkLabel(left_scroll, text=label_text, anchor="w")
            lbl.grid(row=r, column=0, sticky="w", padx=10, pady=6)
            
            entry = ctk.CTkEntry(left_scroll)
            entry.insert(0, str(default_val))
            entry.grid(row=r, column=1, sticky="ew", padx=10, pady=6)
            self.entries[key] = entry
            r += 1

        btn_calc = ctk.CTkButton(
            left_scroll,
            text="Calculate Plan",
            command=self.recalculate,
            font=ctk.CTkFont(weight="bold")
        )
        btn_calc.grid(row=r, column=0, columnspan=2, sticky="ew", padx=10, pady=15)
        r += 1

        # Section: Specific Goals
        lbl_goals = ctk.CTkLabel(left_scroll, text="Specific Life Goals", font=ctk.CTkFont(size=14, weight="bold"))
        lbl_goals.grid(row=r, column=0, columnspan=2, sticky="w", padx=10, pady=(15, 5))
        r += 1

        self.goals_container = ctk.CTkFrame(left_scroll)
        self.goals_container.grid(row=r, column=0, columnspan=2, sticky="ew", padx=10, pady=5)
        self.goals_container.grid_columnconfigure(0, weight=1)
        r += 1

        btn_add_goal = ctk.CTkButton(
            left_scroll,
            text="+ Add Life Goal",
            command=self.add_goal_dialog,
            fg_color="#337AB7",
            hover_color="#286090"
        )
        btn_add_goal.grid(row=r, column=0, columnspan=2, sticky="ew", padx=10, pady=10)

        # Right Panel: Results Cards & Outputs
        right_container = ctk.CTkScrollableFrame(self, label_text="Calculated Results & Corpus Breakdown")
        right_container.grid(row=1, column=1, sticky="nsew", padx=10, pady=10)
        right_container.grid_columnconfigure(0, weight=1)

        self.lbl_future_exp = self._create_result_card(right_container, "Future Monthly Expense at Retirement", "INR 0")
        self.lbl_ret_corpus = self._create_result_card(right_container, "Required Retirement Corpus", "INR 0", is_highlight=True)
        self.lbl_goals_corpus = self._create_result_card(right_container, "Future Cost of Life Goals", "INR 0")
        self.lbl_total_corpus = self._create_result_card(right_container, "Total Required Investment Corpus", "INR 0", is_highlight=True)
        self.lbl_reg_sip = self._create_result_card(right_container, "Standard Monthly SIP Needed", "INR 0", is_accent=True)
        self.lbl_stepup_sip = self._create_result_card(right_container, "Step-Up Starting Monthly SIP (10% Annual Increase)", "INR 0", is_accent=True)
        self.lbl_emergency = self._create_result_card(right_container, "Emergency Fund Target Today", "INR 0")

        self.render_goals_list()

    def _create_result_card(self, parent, title: str, initial_val: str, is_highlight=False, is_accent=False):
        frame = ctk.CTkFrame(parent)
        if is_highlight:
            frame.configure(fg_color=("#DBEAFE", "#1E3A8A"))
        elif is_accent:
            frame.configure(fg_color=("#DCFCE7", "#065F46"))

        frame.pack(fill="x", padx=10, pady=8)

        lbl_t = ctk.CTkLabel(frame, text=title, font=ctk.CTkFont(size=12))
        lbl_t.pack(anchor="w", padx=12, pady=(8, 2))

        lbl_v = ctk.CTkLabel(frame, text=initial_val, font=ctk.CTkFont(size=18, weight="bold"))
        lbl_v.pack(anchor="w", padx=12, pady=(2, 8))
        return lbl_v

    def render_goals_list(self):
        for widget in self.goals_container.winfo_children():
            widget.destroy()

        if not self.goals_list:
            lbl_empty = ctk.CTkLabel(self.goals_container, text="No specific life goals added yet.", text_color="gray")
            lbl_empty.pack(padx=10, pady=10)
            return

        for idx, g in enumerate(self.goals_list):
            row_f = ctk.CTkFrame(self.goals_container)
            row_f.pack(fill="x", padx=5, pady=4)
            
            txt = f"{g.name}: INR {g.current_cost:,.0f} in {g.years_away} yrs (FV: INR {g.future_value:,.0f})"
            lbl = ctk.CTkLabel(row_f, text=txt, font=ctk.CTkFont(size=11), anchor="w")
            lbl.pack(side="left", padx=8, pady=6)

            btn_del = ctk.CTkButton(
                row_f,
                text="Remove",
                width=60,
                height=24,
                fg_color="#D9534F",
                hover_color="#C9302C",
                command=lambda i=idx: self.remove_goal(i)
            )
            btn_del.pack(side="right", padx=8, pady=6)

    def add_goal_dialog(self):
        dialog = ctk.CTkToplevel(self)
        dialog.title("Add Specific Life Goal")
        dialog.geometry("380x320")
        dialog.transient(self)
        dialog.grab_set()

        ctk.CTkLabel(dialog, text="Goal Name:").pack(anchor="w", padx=20, pady=(15, 2))
        entry_name = ctk.CTkEntry(dialog, placeholder_text="e.g. House Downpayment")
        entry_name.pack(fill="x", padx=20, pady=2)

        ctk.CTkLabel(dialog, text="Current Cost (INR):").pack(anchor="w", padx=20, pady=(10, 2))
        entry_cost = ctk.CTkEntry(dialog, placeholder_text="1000000")
        entry_cost.pack(fill="x", padx=20, pady=2)

        ctk.CTkLabel(dialog, text="Years Away:").pack(anchor="w", padx=20, pady=(10, 2))
        entry_years = ctk.CTkEntry(dialog, placeholder_text="10")
        entry_years.pack(fill="x", padx=20, pady=2)

        ctk.CTkLabel(dialog, text="Inflation Rate (%):").pack(anchor="w", padx=20, pady=(10, 2))
        entry_inf = ctk.CTkEntry(dialog)
        entry_inf.insert(0, "7.0")
        entry_inf.pack(fill="x", padx=20, pady=2)

        def save():
            try:
                name = entry_name.get().strip()
                cost = float(entry_cost.get())
                years = int(entry_years.get())
                inf = float(entry_inf.get())
                if not name:
                    messagebox.showerror("Error", "Please enter a valid goal name.")
                    return
                self.goals_list.append(GoalItem(name, cost, years, inf))
                self.render_goals_list()
                self.recalculate()
                dialog.destroy()
            except ValueError:
                messagebox.showerror("Error", "Invalid numeric values entered.")

        ctk.CTkButton(dialog, text="Add Goal", command=save, font=ctk.CTkFont(weight="bold")).pack(pady=15)

    def remove_goal(self, index: int):
        if 0 <= index < len(self.goals_list):
            self.goals_list.pop(index)
            self.render_goals_list()
            self.recalculate()

    def get_planner_instance(self) -> RetirementPlanner:
        try:
            return RetirementPlanner(
                current_age=int(self.entries["current_age"].get()),
                retirement_age=int(self.entries["retirement_age"].get()),
                life_expectancy=int(self.entries["life_expectancy"].get()),
                monthly_expense=float(self.entries["monthly_expense"].get()),
                inflation_rate=float(self.entries["inflation_rate"].get()),
                post_retirement_return=float(self.entries["post_retirement_return"].get()),
                investment_cagr=float(self.entries["investment_cagr"].get()),
                stepup_percentage=float(self.entries["stepup_percentage"].get()),
                emergency_fund_months=int(self.entries["emergency_fund_months"].get()),
                goals=self.goals_list
            )
        except ValueError:
            return RetirementPlanner(goals=self.goals_list)

    def recalculate(self):
        planner = self.get_planner_instance()
        summary = planner.get_summary_report()

        self.lbl_future_exp.configure(text=f"INR {summary['future_monthly_expense']:,.0f}")
        self.lbl_ret_corpus.configure(text=f"INR {summary['retirement_corpus_required']:,.0f}")
        self.lbl_goals_corpus.configure(text=f"INR {summary['total_goals_future_value']:,.0f}")
        self.lbl_total_corpus.configure(text=f"INR {summary['total_target_corpus']:,.0f}")
        self.lbl_reg_sip.configure(text=f"INR {summary['regular_monthly_sip']:,.0f} / Month")
        self.lbl_stepup_sip.configure(text=f"INR {summary['stepup_starting_sip']:,.0f} / Month")
        self.lbl_emergency.configure(text=f"INR {summary['emergency_fund_required']:,.0f}")

    def export_excel(self):
        planner = self.get_planner_instance()
        file_path = filedialog.asksaveasfilename(
            defaultextension=".xlsx",
            filetypes=[("Excel Files", "*.xlsx")],
            title="Save Financial Plan Excel",
            initialfile="Financial_Plan_Retirement.xlsx"
        )
        if file_path:
            try:
                ExcelExporter.export_financial_planner(planner, file_path)
                messagebox.showinfo("Success", f"Financial Plan Excel successfully exported to:\n{file_path}")
            except Exception as e:
                messagebox.showerror("Export Error", f"Failed to export Excel file:\n{str(e)}")
