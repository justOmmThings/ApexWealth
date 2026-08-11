"""
Configuration and UI styling constants for Stock Market Analyzer & Financial Planner.
"""

APP_NAME = "Stock Market & Financial Planner"
APP_VERSION = "1.0.0"

# Appearance Defaults
DEFAULT_APPEARANCE_MODE = "Dark"  # "Light", "Dark", "System"
DEFAULT_COLOR_THEME = "blue"     # "blue", "dark-blue", "green"

# Color Palette
COLORS = {
    "primary": "#1f538d",
    "primary_hover": "#14375e",
    "secondary": "#2b2b2b",
    "accent_green": "#2fa572",
    "accent_red": "#d9534f",
    "accent_blue": "#337ab7",
    "card_bg_dark": "#2b2b2b",
    "card_bg_light": "#f0f2f5",
    "text_dark": "#ffffff",
    "text_light": "#1a1a1a",
    "text_muted": "#8d99ae",
    "border_dark": "#3a3a3a",
    "border_light": "#d1d5db"
}

# Default Calculation Parameters
DEFAULTS = {
    "current_age": 28,
    "retirement_age": 60,
    "life_expectancy": 85,
    "monthly_expense": 50000,
    "inflation_rate": 6.0,
    "post_retirement_return": 8.0,
    "investment_cagr": 12.0,
    "stepup_percentage": 10.0,
    "emergency_fund_months": 6,
    "risk_free_rate": 6.5
}
