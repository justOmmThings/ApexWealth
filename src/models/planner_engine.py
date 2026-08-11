"""
Financial & Retirement Planning Engine.
Calculates inflation-adjusted future values, target retirement corpus,
monthly SIPs, and Step-Up SIP schedules based on Episode 12 principles.
"""

from typing import List, Dict, Any, Tuple


class GoalItem:
    def __init__(self, name: str, current_cost: float, years_away: int, inflation_rate: float):
        self.name = name
        self.current_cost = current_cost
        self.years_away = years_away
        self.inflation_rate = inflation_rate

    @property
    def future_value(self) -> float:
        return self.current_cost * ((1 + self.inflation_rate / 100) ** self.years_away)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "name": self.name,
            "current_cost": self.current_cost,
            "years_away": self.years_away,
            "inflation_rate": self.inflation_rate,
            "future_value": self.future_value
        }


class RetirementPlanner:
    def __init__(
        self,
        current_age: int = 28,
        retirement_age: int = 60,
        life_expectancy: int = 85,
        monthly_expense: float = 50000,
        inflation_rate: float = 6.0,
        post_retirement_return: float = 8.0,
        investment_cagr: float = 12.0,
        stepup_percentage: float = 10.0,
        emergency_fund_months: int = 6,
        goals: List[GoalItem] = None
    ):
        self.current_age = current_age
        self.retirement_age = retirement_age
        self.life_expectancy = life_expectancy
        self.monthly_expense = monthly_expense
        self.inflation_rate = inflation_rate
        self.post_retirement_return = post_retirement_return
        self.investment_cagr = investment_cagr
        self.stepup_percentage = stepup_percentage
        self.emergency_fund_months = emergency_fund_months
        self.goals = goals if goals is not None else []

    @property
    def years_to_retirement(self) -> int:
        return max(0, self.retirement_age - self.current_age)

    @property
    def retirement_duration_years(self) -> int:
        return max(0, self.life_expectancy - self.retirement_age)

    @property
    def future_monthly_expense(self) -> float:
        """Monthly expense required at retirement age adjusted for inflation."""
        return self.monthly_expense * ((1 + self.inflation_rate / 100) ** self.years_to_retirement)

    @property
    def future_annual_expense(self) -> float:
        return self.future_monthly_expense * 12

    @property
    def emergency_fund_required(self) -> float:
        """Current emergency fund target (monthly expense * months)."""
        return self.monthly_expense * self.emergency_fund_months

    @property
    def net_real_post_return(self) -> float:
        """Inflation adjusted real return post-retirement."""
        r = self.post_retirement_return / 100
        i = self.inflation_rate / 100
        if (1 + i) == 0:
            return 0.0
        return ((1 + r) / (1 + i)) - 1

    @property
    def retirement_corpus_required(self) -> float:
        """
        Total corpus required at retirement age to sustain monthly expenses
        considering post-retirement returns & inflation.
        Uses present value of annuity formula adjusted for real return.
        """
        n = self.retirement_duration_years
        real_rate = self.net_real_post_return
        ann_exp = self.future_annual_expense

        if n <= 0:
            return 0.0
        if abs(real_rate) < 1e-6:
            return ann_exp * n

        # Present Value of Annuity formula
        corpus = ann_exp * (1 - (1 + real_rate) ** (-n)) / real_rate
        return max(0.0, corpus)

    @property
    def total_goals_future_value(self) -> float:
        return sum(g.future_value for g in self.goals)

    @property
    def total_target_corpus(self) -> float:
        """Combined total corpus: Retirement Corpus + Future Value of all Life Goals."""
        return self.retirement_corpus_required + self.total_goals_future_value

    def calculate_regular_monthly_sip(self) -> float:
        """
        Calculates constant monthly SIP needed to reach the total target corpus.
        FV = P * [((1 + r)^n - 1) / r] * (1 + r)
        """
        target = self.total_target_corpus
        n_months = self.years_to_retirement * 12
        r_monthly = (self.investment_cagr / 100) / 12

        if target <= 0 or n_months <= 0:
            return 0.0
        if r_monthly <= 0:
            return target / n_months

        factor = (((1 + r_monthly) ** n_months - 1) / r_monthly) * (1 + r_monthly)
        return target / factor

    def calculate_stepup_starting_sip(self) -> float:
        """
        Calculates starting monthly SIP required when increasing monthly SIP annually
        by stepup_percentage.
        """
        target = self.total_target_corpus
        years = self.years_to_retirement
        cagr = self.investment_cagr / 100
        stepup = self.stepup_percentage / 100

        if target <= 0 or years <= 0:
            return 0.0

        # Numerical binary search for initial monthly SIP
        low = 1.0
        high = target
        best_sip = low

        for _ in range(50):
            mid = (low + high) / 2
            accumulated = self._simulate_stepup_corpus(mid, years, cagr, stepup)
            if accumulated >= target:
                best_sip = mid
                high = mid
            else:
                low = mid

        return best_sip

    def _simulate_stepup_corpus(self, start_sip: float, years: int, annual_cagr: float, annual_stepup: float) -> float:
        monthly_rate = annual_cagr / 12
        current_sip = start_sip
        total_corpus = 0.0

        for yr in range(years):
            for _ in range(12):
                total_corpus = (total_corpus + current_sip) * (1 + monthly_rate)
            current_sip *= (1 + annual_stepup)

        return total_corpus

    def get_stepup_schedule(self) -> List[Dict[str, Any]]:
        """Generates year-by-year step-up SIP schedule breakdown."""
        start_sip = self.calculate_stepup_starting_sip()
        years = self.years_to_retirement
        monthly_rate = (self.investment_cagr / 100) / 12
        annual_stepup = self.stepup_percentage / 100

        schedule = []
        current_sip = start_sip
        corpus = 0.0

        for yr in range(1, years + 1):
            annual_invested = current_sip * 12
            year_start_corpus = corpus
            for _ in range(12):
                corpus = (corpus + current_sip) * (1 + monthly_rate)
            interest_earned = corpus - year_start_corpus - annual_invested

            schedule.append({
                "year": yr,
                "age": self.current_age + yr,
                "monthly_sip": current_sip,
                "annual_invested": annual_invested,
                "interest_earned": interest_earned,
                "year_end_corpus": corpus
            })
            current_sip *= (1 + annual_stepup)

        return schedule

    def get_summary_report(self) -> Dict[str, Any]:
        reg_sip = self.calculate_regular_monthly_sip()
        stepup_sip = self.calculate_stepup_starting_sip()
        return {
            "years_to_retirement": self.years_to_retirement,
            "retirement_duration_years": self.retirement_duration_years,
            "future_monthly_expense": self.future_monthly_expense,
            "future_annual_expense": self.future_annual_expense,
            "emergency_fund_required": self.emergency_fund_required,
            "retirement_corpus_required": self.retirement_corpus_required,
            "total_goals_future_value": self.total_goals_future_value,
            "total_target_corpus": self.total_target_corpus,
            "regular_monthly_sip": reg_sip,
            "stepup_starting_sip": stepup_sip,
            "goals": [g.to_dict() for g in self.goals]
        }
