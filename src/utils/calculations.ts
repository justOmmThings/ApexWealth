import { GoalItem, RetirementProfile, PortfolioItem, StepUpScheduleRow, SummaryReport } from '../types/planner';

export function calculateGoalFutureValue(currentCost: number, inflationRate: number, yearsAway: number): number {
  return currentCost * Math.pow(1 + inflationRate / 100, yearsAway);
}

export function calculateRetirementSummary(profile: RetirementProfile, goals: GoalItem[]): SummaryReport {
  const yearsToRetirement = Math.max(0, profile.retirementAge - profile.currentAge);
  const retirementDurationYears = Math.max(0, profile.lifeExpectancy - profile.retirementAge);

  // Inflation-adjusted monthly expense at retirement
  const futureMonthlyExpense = profile.monthlyExpense * Math.pow(1 + profile.inflationRate / 100, yearsToRetirement);
  const futureAnnualExpense = futureMonthlyExpense * 12;

  // Emergency Fund requirement
  const emergencyFundRequired = profile.monthlyExpense * profile.emergencyFundMonths;

  // Net real post-retirement return
  const r = profile.postRetirementReturn / 100;
  const i = profile.inflationRate / 100;
  const realRate = (1 + i) !== 0 ? ((1 + r) / (1 + i)) - 1 : 0;

  // Present value of annuity for retirement duration
  let retirementCorpusRequired = 0;
  if (retirementDurationYears > 0) {
    if (Math.abs(realRate) < 1e-6) {
      retirementCorpusRequired = futureAnnualExpense * retirementDurationYears;
    } else {
      retirementCorpusRequired = futureAnnualExpense * (1 - Math.pow(1 + realRate, -retirementDurationYears)) / realRate;
    }
  }

  // Sum of goals future value
  const totalGoalsFutureValue = goals.reduce((sum, g) => sum + g.futureValue, 0);

  // Combined target corpus
  const totalTargetCorpus = retirementCorpusRequired + totalGoalsFutureValue;

  // Helper to calculate annuity fixed SIP for target over specified years
  const calcFixedSip = (target: number, years: number, annualCagr: number) => {
    const nMonths = years * 12;
    const rMonthly = (annualCagr / 100) / 12;
    if (target <= 0 || nMonths <= 0) return 0;
    if (rMonthly <= 0) return target / nMonths;
    const factor = (((Math.pow(1 + rMonthly, nMonths) - 1) / rMonthly) * (1 + rMonthly));
    return target / factor;
  };

  // 1. Retirement-only SIP calculation (over yearsToRetirement)
  const retirementFixedSip = calcFixedSip(retirementCorpusRequired, yearsToRetirement, profile.investmentCagr);
  const retirementStepUpSip = solveStepUpStartingSip(retirementCorpusRequired, yearsToRetirement, profile.investmentCagr / 100, profile.stepUpPercentage / 100);

  // 2. Goals-specific SIP calculations (EACH GOAL CALCULATED STRICTLY OVER ITS OWN yearsAway!)
  let goalsTotalFixedSip = 0;
  let goalsTotalStepUpSip = 0;

  goals.forEach(g => {
    const gYears = Math.max(1, g.yearsAway);
    const gFixed = calcFixedSip(g.futureValue, gYears, profile.investmentCagr);
    const gStepUp = solveStepUpStartingSip(g.futureValue, gYears, profile.investmentCagr / 100, profile.stepUpPercentage / 100);

    g.monthlySip = gFixed;
    g.stepUpSip = gStepUp;

    goalsTotalFixedSip += gFixed;
    goalsTotalStepUpSip += gStepUp;
  });

  // 3. Combined Monthly SIP Required Today
  const regularMonthlySip = retirementFixedSip + goalsTotalFixedSip;
  const stepUpStartingSip = retirementStepUpSip + goalsTotalStepUpSip;

  return {
    yearsToRetirement,
    retirementDurationYears,
    futureMonthlyExpense,
    futureAnnualExpense,
    emergencyFundRequired,
    retirementCorpusRequired,
    totalGoalsFutureValue,
    totalTargetCorpus,
    regularMonthlySip,
    stepUpStartingSip
  };
}


function solveStepUpStartingSip(target: number, years: number, cagr: number, stepUp: number): number {
  if (target <= 0 || years <= 0) return 0;
  let low = 1.0;
  let high = target;
  let best = low;

  for (let i = 0; i < 50; i++) {
    const mid = (low + high) / 2;
    const accum = simulateStepUp(mid, years, cagr, stepUp);
    if (accum >= target) {
      best = mid;
      high = mid;
    } else {
      low = mid;
    }
  }
  return best;
}

function simulateStepUp(startSip: number, years: number, cagr: number, stepUp: number): number {
  const monthlyRate = cagr / 12;
  let currentSip = startSip;
  let totalCorpus = 0;

  for (let yr = 0; yr < years; yr++) {
    for (let m = 0; m < 12; m++) {
      totalCorpus = (totalCorpus + currentSip) * (1 + monthlyRate);
    }
    currentSip *= (1 + stepUp);
  }
  return totalCorpus;
}

export function generateStepUpSchedule(profile: RetirementProfile, totalTargetCorpus: number): StepUpScheduleRow[] {
  const years = Math.max(0, profile.retirementAge - profile.currentAge);
  if (years <= 0) return [];

  const startSip = solveStepUpStartingSip(totalTargetCorpus, years, profile.investmentCagr / 100, profile.stepUpPercentage / 100);
  const monthlyRate = (profile.investmentCagr / 100) / 12;
  const annualStepUp = profile.stepUpPercentage / 100;

  const schedule: StepUpScheduleRow[] = [];
  let currentSip = startSip;
  let corpus = 0;

  for (let yr = 1; yr <= years; yr++) {
    const annualInvested = currentSip * 12;
    const yearStartCorpus = corpus;

    for (let m = 0; m < 12; m++) {
      corpus = (corpus + currentSip) * (1 + monthlyRate);
    }

    const interestEarned = corpus - yearStartCorpus - annualInvested;

    schedule.push({
      year: yr,
      age: profile.currentAge + yr,
      monthlySip: currentSip,
      annualInvested,
      interestEarned,
      yearEndCorpus: corpus
    });

    currentSip *= (1 + annualStepUp);
  }

  return schedule;
}

export function calculatePortfolioMetrics(items: PortfolioItem[], totalMonthlyBudget: number, riskFreeRate: number) {
  const totalAllocationPct = items.reduce((sum, i) => sum + i.allocationPct, 0);

  let weightedExpectedCagr = 0;
  if (totalAllocationPct > 0) {
    weightedExpectedCagr = items.reduce((sum, i) => sum + i.allocationPct * i.expectedCagr, 0) / totalAllocationPct;
  }

  const equityWeight = items
    .filter(i => !i.category.includes('Debt') && !i.category.includes('Liquid'))
    .reduce((sum, i) => sum + i.allocationPct, 0);

  const estimatedVolatility = Math.max(4, (equityWeight / 100) * 18 + ((100 - equityWeight) / 100) * 4);
  const estimatedSharpeRatio = estimatedVolatility > 0 ? (weightedExpectedCagr - riskFreeRate) / estimatedVolatility : 0;

  // Breakdown by horizon
  const horizonBreakdown: Record<string, number> = {
    'Short-Term (<3 yrs)': 0,
    'Medium-Term (3-5 yrs)': 0,
    'Long-Term (>5 yrs)': 0
  };

  // Breakdown by bucket
  const bucketBreakdown: Record<string, number> = {
    'Core (70%)': 0,
    'Satellite (30%)': 0,
    'Debt/Preservation': 0
  };

  items.forEach(item => {
    if (horizonBreakdown[item.horizon] !== undefined) horizonBreakdown[item.horizon] += item.allocationPct;
    if (bucketBreakdown[item.bucketType] !== undefined) bucketBreakdown[item.bucketType] += item.allocationPct;
  });

  return {
    totalAllocationPct,
    weightedExpectedCagr,
    estimatedVolatility,
    estimatedSharpeRatio,
    horizonBreakdown,
    bucketBreakdown
  };
}
