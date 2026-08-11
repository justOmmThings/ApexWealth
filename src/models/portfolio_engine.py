"""
Asset Allocation & Portfolio Building Engine.
Handles horizon-based buckets, Core (70%) vs Satellite (30%) equity breakdown,
fund/stock allocations, weighted return, and Sharpe Ratio estimation based on Episode 13.
"""

from typing import List, Dict, Any


class PortfolioItem:
    def __init__(
        self,
        name: str,
        category: str,         # "Index", "Flexi Cap", "Mid Cap", "Small Cap", "Direct Stock", "Debt/Liquid", "Gold"
        horizon: str,          # "Short-Term (<3 yrs)", "Medium-Term (3-5 yrs)", "Long-Term (>5 yrs)"
        bucket_type: str,      # "Core (70%)", "Satellite (30%)", "Debt/Preservation"
        allocation_pct: float, # Percentage allocation in portfolio e.g. 25.0
        expected_cagr: float   # Expected CAGR return e.g. 12.0
    ):
        self.name = name
        self.category = category
        self.horizon = horizon
        self.bucket_type = bucket_type
        self.allocation_pct = allocation_pct
        self.expected_cagr = expected_cagr

    def monthly_amount(self, total_monthly_budget: float) -> float:
        return total_monthly_budget * (self.allocation_pct / 100.0)

    def to_dict(self, total_monthly_budget: float = 0.0) -> Dict[str, Any]:
        return {
            "name": self.name,
            "category": self.category,
            "horizon": self.horizon,
            "bucket_type": self.bucket_type,
            "allocation_pct": self.allocation_pct,
            "expected_cagr": self.expected_cagr,
            "monthly_amount": self.monthly_amount(total_monthly_budget)
        }


class PortfolioManager:
    def __init__(
        self,
        total_monthly_budget: float = 25000.0,
        risk_profile: str = "Moderate",  # "Conservative", "Moderate", "Aggressive"
        risk_free_rate: float = 6.5,
        items: List[PortfolioItem] = None
    ):
        self.total_monthly_budget = total_monthly_budget
        self.risk_profile = risk_profile
        self.risk_free_rate = risk_free_rate
        self.items = items if items is not None else self.get_default_items()

    @staticmethod
    def get_default_items() -> List[PortfolioItem]:
        """Provides default portfolio structure recommended in Episode 13."""
        return [
            PortfolioItem("Nifty 50 Index Fund", "Index", "Long-Term (>5 yrs)", "Core (70%)", 35.0, 12.0),
            PortfolioItem("Parag Parikh Flexi Cap Fund", "Flexi Cap", "Long-Term (>5 yrs)", "Core (70%)", 35.0, 14.0),
            PortfolioItem("Nippon India Small Cap Fund", "Small Cap", "Long-Term (>5 yrs)", "Satellite (30%)", 15.0, 18.0),
            PortfolioItem("Direct Stocks (Top Pick Quality Growth)", "Direct Stock", "Long-Term (>5 yrs)", "Satellite (30%)", 15.0, 16.0),
        ]

    @property
    def total_allocation_pct(self) -> float:
        return sum(item.allocation_pct for item in self.items)

    @property
    def weighted_expected_cagr(self) -> float:
        total_weight = self.total_allocation_pct
        if total_weight <= 0:
            return 0.0
        weighted_sum = sum(item.allocation_pct * item.expected_cagr for item in self.items)
        return weighted_sum / total_weight

    @property
    def estimated_volatility(self) -> float:
        """Rough risk volatility estimation based on asset mix."""
        if not self.items:
            return 10.0
        equity_weight = sum(item.allocation_pct for item in self.items if "Debt" not in item.category and "Liquid" not in item.category)
        # Proxy standard deviation: Debt ~4%, Equity ~15-22%
        vol = (equity_weight / 100.0) * 18.0 + ((100.0 - equity_weight) / 100.0) * 4.0
        return max(4.0, vol)

    @property
    def estimated_sharpe_ratio(self) -> float:
        expected = self.weighted_expected_cagr
        rf = self.risk_free_rate
        vol = self.estimated_volatility
        if vol <= 0:
            return 0.0
        return (expected - rf) / vol

    def get_horizon_breakdown(self) -> Dict[str, float]:
        """Returns percentage split across short, medium, long term horizons."""
        breakdown = {"Short-Term (<3 yrs)": 0.0, "Medium-Term (3-5 yrs)": 0.0, "Long-Term (>5 yrs)": 0.0}
        for item in self.items:
            key = item.horizon
            if key in breakdown:
                breakdown[key] += item.allocation_pct
            else:
                breakdown[key] = item.allocation_pct
        return breakdown

    def get_bucket_breakdown(self) -> Dict[str, float]:
        """Returns percentage split across Core vs Satellite vs Debt."""
        breakdown = {"Core (70%)": 0.0, "Satellite (30%)": 0.0, "Debt/Preservation": 0.0}
        for item in self.items:
            key = item.bucket_type
            if key in breakdown:
                breakdown[key] += item.allocation_pct
            else:
                breakdown[key] = item.allocation_pct
        return breakdown

    def get_summary_report(self) -> Dict[str, Any]:
        return {
            "total_monthly_budget": self.total_monthly_budget,
            "risk_profile": self.risk_profile,
            "total_allocation_pct": self.total_allocation_pct,
            "weighted_expected_cagr": self.weighted_expected_cagr,
            "estimated_volatility": self.estimated_volatility,
            "estimated_sharpe_ratio": self.estimated_sharpe_ratio,
            "horizon_breakdown": self.get_horizon_breakdown(),
            "bucket_breakdown": self.get_bucket_breakdown(),
            "items": [item.to_dict(self.total_monthly_budget) for item in self.items]
        }
