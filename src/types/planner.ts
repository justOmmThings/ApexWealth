export interface GoalItem {
  id: string;
  name: string;
  currentCost: number;
  yearsAway: number;
  inflationRate: number;
  futureValue: number;
  monthlySip?: number;
  stepUpSip?: number;
}


export interface RetirementProfile {
  currentAge: number;
  retirementAge: number;
  lifeExpectancy: number;
  monthlyExpense: number;
  inflationRate: number;
  postRetirementReturn: number;
  investmentCagr: number;
  stepUpPercentage: number;
  emergencyFundMonths: number;
}

export interface PortfolioItem {
  id: string;
  name: string;
  category: 'Index' | 'Flexi Cap' | 'Mid Cap' | 'Small Cap' | 'Direct Stock' | 'Debt/Liquid' | 'Gold';
  horizon: 'Short-Term (<3 yrs)' | 'Medium-Term (3-5 yrs)' | 'Long-Term (>5 yrs)';
  bucketType: 'Core (70%)' | 'Satellite (30%)' | 'Debt/Preservation';
  allocationPct: number;
  expectedCagr: number;
}

export interface StepUpScheduleRow {
  year: number;
  age: number;
  monthlySip: number;
  annualInvested: number;
  interestEarned: number;
  yearEndCorpus: number;
}

export interface SummaryReport {
  yearsToRetirement: number;
  retirementDurationYears: number;
  futureMonthlyExpense: number;
  futureAnnualExpense: number;
  emergencyFundRequired: number;
  retirementCorpusRequired: number;
  totalGoalsFutureValue: number;
  totalTargetCorpus: number;
  regularMonthlySip: number;
  stepUpStartingSip: number;
}

export interface SavedPlanState {
  version: string;
  savedAt: string;
  profile: RetirementProfile;
  goals: GoalItem[];
  portfolioItems: PortfolioItem[];
  monthlyBudget: number;
  riskProfile: string;
}

