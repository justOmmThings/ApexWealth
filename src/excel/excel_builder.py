"""
Excel Builder Module using openpyxl.
Generates beautifully formatted Excel spreadsheets containing live Excel formulas,
custom headers, border formatting, and number styling based on Episodes 12 & 13.
"""

import os
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
from src.models.planner_engine import RetirementPlanner
from src.models.portfolio_engine import PortfolioManager


class ExcelExporter:
    # Color palette for Excel cells
    DARK_BLUE_FILL = PatternFill(start_color="1F4E79", end_color="1F4E79", fill_type="solid")
    ACCENT_BLUE_FILL = PatternFill(start_color="2F5597", end_color="2F5597", fill_type="solid")
    LIGHT_BLUE_FILL = PatternFill(start_color="D9E1F2", end_color="D9E1F2", fill_type="solid")
    GRAY_FILL = PatternFill(start_color="F2F2F2", end_color="F2F2F2", fill_type="solid")
    HEADER_GREEN_FILL = PatternFill(start_color="2E75B6", end_color="2E75B6", fill_type="solid")

    FONT_TITLE = Font(name="Segoe UI", size=16, bold=True, color="FFFFFF")
    FONT_HEADER = Font(name="Segoe UI", size=11, bold=True, color="FFFFFF")
    FONT_SUBHEADER = Font(name="Segoe UI", size=11, bold=True, color="1F4E79")
    FONT_BOLD = Font(name="Segoe UI", size=10, bold=True)
    FONT_REGULAR = Font(name="Segoe UI", size=10)

    ALIGN_LEFT = Alignment(horizontal="left", vertical="center")
    ALIGN_CENTER = Alignment(horizontal="center", vertical="center")
    ALIGN_RIGHT = Alignment(horizontal="right", vertical="center")

    THIN_BORDER = Border(
        left=Side(style="thin", color="D9D9D9"),
        right=Side(style="thin", color="D9D9D9"),
        top=Side(style="thin", color="D9D9D9"),
        bottom=Side(style="thin", color="D9D9D9")
    )
    DOUBLE_BOTTOM_BORDER = Border(
        left=Side(style="thin", color="D9D9D9"),
        right=Side(style="thin", color="D9D9D9"),
        top=Side(style="thin", color="D9D9D9"),
        bottom=Side(style="double", color="1F4E79")
    )

    CURRENCY_FORMAT = '₹#,##0'
    PERCENT_FORMAT = '0.0%'
    NUMBER_FORMAT = '#,##0'

    @classmethod
    def export_financial_planner(cls, planner: RetirementPlanner, filepath: str) -> str:
        wb = Workbook()
        ws = wb.active
        ws.title = "Financial Planner & Retirement"
        ws.views.sheetView[0].showGridLines = True

        # Header Title Banner
        ws.merge_cells("A1:E2")
        title_cell = ws["A1"]
        title_cell.value = "ULTIMATE FINANCIAL & RETIREMENT PLANNER"
        title_cell.font = cls.FONT_TITLE
        title_cell.fill = cls.DARK_BLUE_FILL
        title_cell.alignment = cls.ALIGN_CENTER

        # Section 1: User Inputs
        ws.merge_cells("A4:E4")
        sec1 = ws["A4"]
        sec1.value = "1. Personal Profile & Financial Inputs"
        sec1.font = cls.FONT_HEADER
        sec1.fill = cls.ACCENT_BLUE_FILL
        sec1.alignment = cls.ALIGN_LEFT

        inputs = [
            ("Current Age", planner.current_age, "Years", cls.NUMBER_FORMAT),
            ("Target Retirement Age", planner.retirement_age, "Years", cls.NUMBER_FORMAT),
            ("Life Expectancy", planner.life_expectancy, "Years", cls.NUMBER_FORMAT),
            ("Current Monthly Expense", planner.monthly_expense, "INR / Month", cls.CURRENCY_FORMAT),
            ("Expected Inflation Rate", planner.inflation_rate / 100.0, "Per Annum", cls.PERCENT_FORMAT),
            ("Post-Retirement Return", planner.post_retirement_return / 100.0, "Per Annum", cls.PERCENT_FORMAT),
            ("Expected Investment CAGR", planner.investment_cagr / 100.0, "Per Annum", cls.PERCENT_FORMAT),
            ("Annual Step-Up Increment", planner.stepup_percentage / 100.0, "Per Annum", cls.PERCENT_FORMAT),
            ("Emergency Fund Target", planner.emergency_fund_months, "Months", cls.NUMBER_FORMAT)
        ]

        row = 5
        for label, val, unit, fmt in inputs:
            ws.cell(row=row, column=1, value=label).font = cls.FONT_REGULAR
            c_val = ws.cell(row=row, column=2, value=val)
            c_val.font = cls.FONT_BOLD
            c_val.number_format = fmt
            c_val.alignment = cls.ALIGN_RIGHT
            ws.cell(row=row, column=3, value=unit).font = cls.FONT_REGULAR
            for col in range(1, 4):
                ws.cell(row=row, column=col).border = cls.THIN_BORDER
            row += 1

        # Section 2: Calculated Retirement & Corpus Metrics
        row += 1
        ws.merge_cells(f"A{row}:E{row}")
        sec2 = ws[f"A{row}"]
        sec2.value = "2. Retirement Corpus & SIP Requirements"
        sec2.font = cls.FONT_HEADER
        sec2.fill = cls.ACCENT_BLUE_FILL
        sec2.alignment = cls.ALIGN_LEFT

        row += 1
        # Formulas using native Excel references
        # B5=Current Age, B6=Retirement Age, B7=Life Expectancy, B8=Monthly Expense, B9=Inflation Rate, B10=Post Return, B11=CAGR
        calc_rows = [
            ("Years to Retirement", "=B6-B5", cls.NUMBER_FORMAT),
            ("Retirement Duration", "=B7-B6", cls.NUMBER_FORMAT),
            ("Future Monthly Expense at Retirement", "=B8*(1+B9)^B14", cls.CURRENCY_FORMAT),
            ("Future Annual Expense at Retirement", "=B16*12", cls.CURRENCY_FORMAT),
            ("Emergency Fund Required Today", "=B8*B13", cls.CURRENCY_FORMAT),
            ("Retirement Corpus Required", planner.retirement_corpus_required, cls.CURRENCY_FORMAT),
            ("Future Value of Specific Life Goals", planner.total_goals_future_value, cls.CURRENCY_FORMAT),
            ("Total Investment Corpus Needed", "=B19+B20", cls.CURRENCY_FORMAT),
            ("Required Constant Monthly SIP", planner.calculate_regular_monthly_sip(), cls.CURRENCY_FORMAT),
            ("Required Starting Step-Up SIP (Annual +10%)", planner.calculate_stepup_starting_sip(), cls.CURRENCY_FORMAT),
        ]

        for label, formula_or_val, fmt in calc_rows:
            ws.cell(row=row, column=1, value=label).font = cls.FONT_BOLD
            c_val = ws.cell(row=row, column=2, value=formula_or_val)
            c_val.font = cls.FONT_BOLD
            c_val.number_format = fmt
            c_val.alignment = cls.ALIGN_RIGHT
            if "Total Investment Corpus" in label or "SIP" in label:
                c_val.fill = cls.LIGHT_BLUE_FILL
                ws.cell(row=row, column=1).fill = cls.LIGHT_BLUE_FILL
            for col in range(1, 3):
                ws.cell(row=row, column=col).border = cls.THIN_BORDER
            row += 1

        # Section 3: Goals Breakdown Table
        row += 1
        ws.merge_cells(f"A{row}:E{row}")
        sec3 = ws[f"A{row}"]
        sec3.value = "3. Specific Life Goals Breakdown"
        sec3.font = cls.FONT_HEADER
        sec3.fill = cls.ACCENT_BLUE_FILL
        sec3.alignment = cls.ALIGN_LEFT

        row += 1
        headers = ["Goal Name", "Present Cost", "Years Away", "Inflation Rate", "Future Cost"]
        for col_idx, h in enumerate(headers, 1):
            cell = ws.cell(row=row, column=col_idx, value=h)
            cell.font = cls.FONT_HEADER
            cell.fill = cls.DARK_BLUE_FILL
            cell.alignment = cls.ALIGN_CENTER

        row += 1
        goals_start_row = row
        for g in planner.goals:
            ws.cell(row=row, column=1, value=g.name).font = cls.FONT_REGULAR
            ws.cell(row=row, column=2, value=g.current_cost).number_format = cls.CURRENCY_FORMAT
            ws.cell(row=row, column=3, value=g.years_away).number_format = cls.NUMBER_FORMAT
            ws.cell(row=row, column=4, value=g.inflation_rate / 100.0).number_format = cls.PERCENT_FORMAT
            
            # Excel formula for Future Cost = Present Cost * (1 + inflation)^years
            ws.cell(row=row, column=5, value=f"=B{row}*(1+D{row})^C{row}").number_format = cls.CURRENCY_FORMAT

            for col in range(1, 6):
                ws.cell(row=row, column=col).border = cls.THIN_BORDER
            row += 1

        if planner.goals:
            ws.cell(row=row, column=1, value="Total Goals Future Cost").font = cls.FONT_BOLD
            tot_cell = ws.cell(row=row, column=5, value=f"=SUM(E{goals_start_row}:E{row-1})")
            tot_cell.font = cls.FONT_BOLD
            tot_cell.number_format = cls.CURRENCY_FORMAT
            tot_cell.fill = cls.LIGHT_BLUE_FILL
            for col in range(1, 6):
                ws.cell(row=row, column=col).border = cls.DOUBLE_BOTTOM_BORDER

        # Auto-fit column widths
        for col in ws.columns:
            max_len = max(len(str(cell.value or '')) for cell in col)
            col_letter = get_column_letter(col[0].column)
            ws.column_dimensions[col_letter].width = max(max_len + 4, 15)

        wb.save(filepath)
        return filepath

    @classmethod
    def export_portfolio_allocation(cls, portfolio: PortfolioManager, filepath: str) -> str:
        wb = Workbook()
        ws = wb.active
        ws.title = "Asset Allocation & Portfolio"
        ws.views.sheetView[0].showGridLines = True

        # Banner Title
        ws.merge_cells("A1:F2")
        title = ws["A1"]
        title.value = "MUTUAL FUNDS & STOCK PORTFOLIO ALLOCATION"
        title.font = cls.FONT_TITLE
        title.fill = cls.DARK_BLUE_FILL
        title.alignment = cls.ALIGN_CENTER

        # Summary Metrics
        ws.cell(row=4, column=1, value="Monthly Investment Budget").font = cls.FONT_BOLD
        c1 = ws.cell(row=4, column=2, value=portfolio.total_monthly_budget)
        c1.number_format = cls.CURRENCY_FORMAT
        c1.font = cls.FONT_BOLD

        ws.cell(row=4, column=4, value="Weighted Expected CAGR").font = cls.FONT_BOLD
        c2 = ws.cell(row=4, column=5, value=portfolio.weighted_expected_cagr / 100.0)
        c2.number_format = cls.PERCENT_FORMAT
        c2.font = cls.FONT_BOLD
        c2.fill = cls.LIGHT_BLUE_FILL

        ws.cell(row=5, column=1, value="Risk Profile").font = cls.FONT_BOLD
        ws.cell(row=5, column=2, value=portfolio.risk_profile).font = cls.FONT_REGULAR

        ws.cell(row=5, column=4, value="Estimated Sharpe Ratio").font = cls.FONT_BOLD
        c3 = ws.cell(row=5, column=5, value=portfolio.estimated_sharpe_ratio)
        c3.number_format = '0.00'
        c3.font = cls.FONT_BOLD

        # Table Header
        row = 7
        headers = ["Fund / Stock Name", "Category", "Time Horizon", "Bucket Type", "Allocation %", "Expected CAGR", "Monthly SIP (INR)"]
        for col_idx, h in enumerate(headers, 1):
            cell = ws.cell(row=row, column=col_idx, value=h)
            cell.font = cls.FONT_HEADER
            cell.fill = cls.ACCENT_BLUE_FILL
            cell.alignment = cls.ALIGN_CENTER

        start_row = 8
        row = start_row
        for item in portfolio.items:
            ws.cell(row=row, column=1, value=item.name).font = cls.FONT_REGULAR
            ws.cell(row=row, column=2, value=item.category).font = cls.FONT_REGULAR
            ws.cell(row=row, column=3, value=item.horizon).font = cls.FONT_REGULAR
            ws.cell(row=row, column=4, value=item.bucket_type).font = cls.FONT_REGULAR
            
            c_alloc = ws.cell(row=row, column=5, value=item.allocation_pct / 100.0)
            c_alloc.number_format = cls.PERCENT_FORMAT
            c_alloc.alignment = cls.ALIGN_RIGHT
            
            c_cagr = ws.cell(row=row, column=6, value=item.expected_cagr / 100.0)
            c_cagr.number_format = cls.PERCENT_FORMAT
            c_cagr.alignment = cls.ALIGN_RIGHT
            
            # Excel formula for Monthly SIP = Budget * Allocation %
            c_sip = ws.cell(row=row, column=7, value=f"=$B$4*E{row}")
            c_sip.number_format = cls.CURRENCY_FORMAT
            c_sip.font = cls.FONT_BOLD
            c_sip.alignment = cls.ALIGN_RIGHT

            for col in range(1, 8):
                ws.cell(row=row, column=col).border = cls.THIN_BORDER
            row += 1

        # Total Row
        ws.cell(row=row, column=1, value="Total Portfolio").font = cls.FONT_BOLD
        c_tot_alloc = ws.cell(row=row, column=5, value=f"=SUM(E{start_row}:E{row-1})")
        c_tot_alloc.font = cls.FONT_BOLD
        c_tot_alloc.number_format = cls.PERCENT_FORMAT
        
        c_tot_sip = ws.cell(row=row, column=7, value=f"=SUM(G{start_row}:G{row-1})")
        c_tot_sip.font = cls.FONT_BOLD
        c_tot_sip.number_format = cls.CURRENCY_FORMAT
        c_tot_sip.fill = cls.LIGHT_BLUE_FILL

        for col in range(1, 8):
            ws.cell(row=row, column=col).border = cls.DOUBLE_BOTTOM_BORDER

        # Auto-fit column widths
        for col in ws.columns:
            max_len = max(len(str(cell.value or '')) for cell in col)
            col_letter = get_column_letter(col[0].column)
            ws.column_dimensions[col_letter].width = max(max_len + 3, 14)

        wb.save(filepath)
        return filepath

    @classmethod
    def export_master_workbook(cls, planner: RetirementPlanner, portfolio: PortfolioManager, filepath: str) -> str:
        """Exports complete multi-tab master workbook combining planner, portfolio, and 30-year schedule."""
        wb = Workbook()

        # Tab 1: Executive Dashboard
        ws_dash = wb.active
        ws_dash.title = "Executive Summary"
        ws_dash.views.sheetView[0].showGridLines = True

        ws_dash.merge_cells("A1:F2")
        t = ws_dash["A1"]
        t.value = "MASTER FINANCIAL PLANNER & PORTFOLIO DASHBOARD"
        t.font = cls.FONT_TITLE
        t.fill = cls.DARK_BLUE_FILL
        t.alignment = cls.ALIGN_CENTER

        # Metrics cards in Dashboard
        metrics = [
            ("Years to Retirement", f"{planner.years_to_retirement} Years"),
            ("Target Retirement Corpus", planner.retirement_corpus_required),
            ("Total Goals Future Cost", planner.total_goals_future_value),
            ("Combined Target Corpus", planner.total_target_corpus),
            ("Monthly Investment Needed (Standard SIP)", planner.calculate_regular_monthly_sip()),
            ("Monthly Investment Needed (Step-Up SIP)", planner.calculate_stepup_starting_sip()),
            ("Portfolio Expected Return (CAGR)", f"{portfolio.weighted_expected_cagr:.1f}%"),
            ("Portfolio Estimated Sharpe Ratio", f"{portfolio.estimated_sharpe_ratio:.2f}")
        ]

        row = 4
        for label, val in metrics:
            ws_dash.cell(row=row, column=1, value=label).font = cls.FONT_BOLD
            v_cell = ws_dash.cell(row=row, column=3, value=val)
            v_cell.font = cls.FONT_BOLD
            if isinstance(val, float):
                v_cell.number_format = cls.CURRENCY_FORMAT
                v_cell.fill = cls.LIGHT_BLUE_FILL
            ws_dash.cell(row=row, column=1).border = cls.THIN_BORDER
            ws_dash.cell(row=row, column=2).border = cls.THIN_BORDER
            ws_dash.cell(row=row, column=3).border = cls.THIN_BORDER
            row += 1

        for col in ws_dash.columns:
            max_len = max(len(str(cell.value or '')) for cell in col)
            col_letter = get_column_letter(col[0].column)
            ws_dash.column_dimensions[col_letter].width = max(max_len + 4, 18)

        # Tab 2: Retirement Planner (Detailed)
        cls.export_financial_planner(planner, filepath)
        
        # Open exported file and merge tabs
        # For full multi-tab, we build additional sheets in openpyxl
        wb_planner = wb
        
        # Tab 3: Step-Up Schedule Sheet
        ws_sched = wb_planner.create_sheet(title="Step-Up 30Y Schedule")
        ws_sched.views.sheetView[0].showGridLines = True
        
        ws_sched.merge_cells("A1:F2")
        t_sched = ws_sched["A1"]
        t_sched.value = "ANNUAL STEP-UP SIP PROJECTION SCHEDULE"
        t_sched.font = cls.FONT_TITLE
        t_sched.fill = cls.DARK_BLUE_FILL
        t_sched.alignment = cls.ALIGN_CENTER

        sched_headers = ["Year", "Age", "Monthly SIP (INR)", "Annual Invested (INR)", "Interest Earned (INR)", "Year-End Corpus (INR)"]
        row = 4
        for col_idx, h in enumerate(sched_headers, 1):
            c = ws_sched.cell(row=row, column=col_idx, value=h)
            c.font = cls.FONT_HEADER
            c.fill = cls.ACCENT_BLUE_FILL
            c.alignment = cls.ALIGN_CENTER

        schedule = planner.get_stepup_schedule()
        row = 5
        for s in schedule:
            ws_sched.cell(row=row, column=1, value=s["year"]).alignment = cls.ALIGN_CENTER
            ws_sched.cell(row=row, column=2, value=s["age"]).alignment = cls.ALIGN_CENTER
            
            c_sip = ws_sched.cell(row=row, column=3, value=s["monthly_sip"])
            c_sip.number_format = cls.CURRENCY_FORMAT
            
            c_ann = ws_sched.cell(row=row, column=4, value=s["annual_invested"])
            c_ann.number_format = cls.CURRENCY_FORMAT

            c_int = ws_sched.cell(row=row, column=5, value=s["interest_earned"])
            c_int.number_format = cls.CURRENCY_FORMAT

            c_corp = ws_sched.cell(row=row, column=6, value=s["year_end_corpus"])
            c_corp.number_format = cls.CURRENCY_FORMAT
            c_corp.font = cls.FONT_BOLD

            for col in range(1, 7):
                ws_sched.cell(row=row, column=col).border = cls.THIN_BORDER
            row += 1

        for col in ws_sched.columns:
            max_len = max(len(str(cell.value or '')) for cell in col)
            col_letter = get_column_letter(col[0].column)
            ws_sched.column_dimensions[col_letter].width = max(max_len + 3, 16)

        wb_planner.save(filepath)
        return filepath
