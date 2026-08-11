# Apex Wealth

Apex Wealth is a personal finance tool designed to help you plan your investments, calculate your retirement needs, and manage your long-term goals.

---

## What Apex Wealth Does

### 1. SIP Calculator
The SIP Calculator helps you figure out how much money you need to invest every month to reach your financial targets.

- Retirement Planning: Calculates the exact lump sum needed on your retirement day to support your monthly living expenses, accounting for inflation.
- Dedicated Life Goals: Add specific milestones like buying a home, paying for higher education, or buying a vehicle. Each goal is calculated strictly over its own time horizon (for example, a 5-year goal is calculated using 5 years of investments).
- Step-Up Savings Strategy: Compare a fixed monthly investment against a step-up investment strategy that increases your savings every year as your salary grows.

### 2. Investment Manager
The Investment Manager lets you structure where your money goes across different asset classes like Equity, Debt, and Gold.

- Preset Risk Strategies:
  - Conservative Plan (8% target return)
  - Moderate Plan (14% target return)
  - Aggressive Plan (20% target return)
- Interactive Asset Table: Add, edit, or remove mutual funds and asset classes. The tool automatically computes your total weighted return and projects your final goal corpus.
- Excel & JSON Export: Save your financial plans to JSON or export complete multi-sheet workbooks for offline review.

---

## Getting Started

### Prerequisites
- Node.js 18 or higher
- npm package manager

### Local Setup

1. Install project dependencies:
   ```bash
   npm install
   ```

2. Start the local development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your web browser.

3. Build for production:
   ```bash
   npm run build
   ```

---

## Tech Stack

- React 18 with TypeScript
- Tailwind CSS
- Lucide React Icons
- SheetJS (XLSX) for Excel Export
- Vite

---

## License

MIT License. Free for personal wealth planning and financial modeling.
