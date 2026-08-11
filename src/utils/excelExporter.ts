import * as XLSX from 'xlsx';
import { StepUpScheduleRow, PortfolioItem, SummaryReport } from '../types/planner';

export function exportMasterExcel(
  summary: SummaryReport,
  schedule: StepUpScheduleRow[],
  portfolioItems: PortfolioItem[],
  monthlyBudget: number
) {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Executive Summary
  const summaryData = [
    ['Executive Summary', 'Value'],
    ['Years to Retirement', `${summary.yearsToRetirement} Years`],
    ['Retirement Duration', `${summary.retirementDurationYears} Years`],
    ['Future Monthly Expense', summary.futureMonthlyExpense],
    ['Future Annual Expense', summary.futureAnnualExpense],
    ['Emergency Fund Target', summary.emergencyFundRequired],
    ['Retirement Corpus Required', summary.retirementCorpusRequired],
    ['Total Goals Future Cost', summary.totalGoalsFutureValue],
    ['Combined Target Corpus', summary.totalTargetCorpus],
    ['Standard Monthly SIP Needed', summary.regularMonthlySip],
    ['Step-Up Starting Monthly SIP (10% Annual Inc)', summary.stepUpStartingSip]
  ];
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Executive Summary');

  // Sheet 2: Step-Up 30-Year Schedule
  const scheduleData = schedule.map(s => ({
    'Year': s.year,
    'Age': s.age,
    'Monthly SIP (INR)': Math.round(s.monthlySip),
    'Annual Invested (INR)': Math.round(s.annualInvested),
    'Interest Earned (INR)': Math.round(s.interestEarned),
    'Year-End Corpus (INR)': Math.round(s.yearEndCorpus)
  }));
  const wsSchedule = XLSX.utils.json_to_sheet(scheduleData);
  XLSX.utils.book_append_sheet(wb, wsSchedule, '30-Year Step-Up Schedule');

  // Sheet 3: Portfolio Holdings
  const portfolioData = portfolioItems.map(item => ({
    'Holding Name': item.name,
    'Category': item.category,
    'Time Horizon': item.horizon,
    'Bucket Type': item.bucketType,
    'Allocation %': `${item.allocationPct}%`,
    'Expected CAGR %': `${item.expectedCagr}%`,
    'Monthly Investment (INR)': Math.round(monthlyBudget * (item.allocationPct / 100))
  }));
  const wsPortfolio = XLSX.utils.json_to_sheet(portfolioData);
  XLSX.utils.book_append_sheet(wb, wsPortfolio, 'Portfolio Holdings');

  XLSX.writeFile(wb, 'Master_Financial_Plan_Portfolio.xlsx');
}
