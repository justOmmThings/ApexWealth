import React, { useState } from 'react';
import { RetirementProfile, GoalItem, SummaryReport } from '../types/planner';
import { Plus, Trash2, Sliders, ShieldAlert, TrendingUp, Sparkles, Target } from 'lucide-react';
import { InfoCloud } from './InfoCloud';

interface RetirementTabProps {
  profile: RetirementProfile;
  setProfile: React.Dispatch<React.SetStateAction<RetirementProfile>>;
  goals: GoalItem[];
  setGoals: React.Dispatch<React.SetStateAction<GoalItem[]>>;
  summary: SummaryReport;
}

export const RetirementTab: React.FC<RetirementTabProps> = ({
  profile,
  setProfile,
  goals,
  setGoals,
  summary
}) => {
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [newGoalName, setNewGoalName] = useState('');
  const [newGoalCost, setNewGoalCost] = useState('1500000');
  const [newGoalYears, setNewGoalYears] = useState('15');
  const [newGoalInf, setNewGoalInf] = useState('7.0');

  const handleInputChange = (field: keyof RetirementProfile, value: number) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalName.trim()) return;

    const cost = parseFloat(newGoalCost) || 0;
    const years = parseInt(newGoalYears) || 1;
    const inf = parseFloat(newGoalInf) || 6;
    const fv = cost * Math.pow(1 + inf / 100, years);

    const goal: GoalItem = {
      id: Date.now().toString(),
      name: newGoalName.trim(),
      currentCost: cost,
      yearsAway: years,
      inflationRate: inf,
      futureValue: fv
    };

    setGoals(prev => [...prev, goal]);
    setNewGoalName('');
    setShowGoalModal(false);
  };

  const handleRemoveGoal = (id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id));
  };

  const formatINR = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 lg:p-8">
      {/* Left Column: Interactive Inputs & Parameters */}
      <div className="lg:col-span-5 space-y-6">
        <div className="ui-card rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[var(--border-main)] pb-4">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-blue-500" />
              <h2 className="text-sm font-bold text-[var(--text-primary)]">Your Details</h2>
            </div>
            <span className="text-[11px] font-medium text-[var(--text-muted)] uppercase tracking-wider">
              {summary.yearsToRetirement} Years Horizon
            </span>
          </div>

          <div className="space-y-4">
            {/* Age Configuration */}
            <div>
              <div className="flex justify-between text-xs mb-1.5 font-medium">
                <span className="text-[var(--text-secondary)]">Current Age vs Retirement Age</span>
                <span className="font-semibold text-blue-500 font-numeric">{profile.currentAge} yrs → {profile.retirementAge} yrs</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-[var(--text-secondary)] font-medium block mb-1">Current Age</label>
                  <div className="relative">
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)] font-medium">yrs</span>
                    <input
                      type="number"
                      value={profile.currentAge || ''}
                      onFocus={e => e.target.select()}
                      onChange={e => handleInputChange('currentAge', e.target.value === '' ? 0 : parseInt(e.target.value) || 0)}
                      className="w-full bg-[var(--surface-subtle)] border border-[var(--border-main)] rounded-xl px-3 py-2 text-xs font-semibold text-[var(--text-primary)] font-numeric focus:outline-none focus:border-blue-500"
                      placeholder="Current Age"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] text-[var(--text-secondary)] font-medium block mb-1">Retirement Age</label>
                  <div className="relative">
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)] font-medium">yrs</span>
                    <input
                      type="number"
                      value={profile.retirementAge || ''}
                      onFocus={e => e.target.select()}
                      onChange={e => handleInputChange('retirementAge', e.target.value === '' ? 0 : parseInt(e.target.value) || 0)}
                      className="w-full bg-[var(--surface-subtle)] border border-[var(--border-main)] rounded-xl px-3 py-2 text-xs font-semibold text-[var(--text-primary)] font-numeric focus:outline-none focus:border-blue-500"
                      placeholder="Retirement Age"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Monthly Expense Input */}
            <div>
              <label className="text-xs text-[var(--text-secondary)] font-medium block mb-1.5">Current Monthly Living Expense</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)] font-semibold">₹</span>
                <input
                  type="number"
                  value={profile.monthlyExpense || ''}
                  onFocus={e => e.target.select()}
                  onChange={e => handleInputChange('monthlyExpense', e.target.value === '' ? 0 : parseFloat(e.target.value) || 0)}
                  className="w-full bg-[var(--surface-subtle)] border border-[var(--border-main)] rounded-xl pl-7 pr-3 py-2.5 text-sm font-bold text-[var(--text-primary)] font-numeric focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Inflation & Post-Retirement Return */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-[var(--text-secondary)] font-medium flex items-center mb-1">
                  <span>Expected Inflation</span>
                  <InfoCloud title="Inflation Rate" text="How much prices go up every year. If something costs $100 today, inflation makes it cost more in the future." />
                </label>
                <div className="relative">
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)] font-medium">%</span>
                  <input
                    type="number"
                    step="0.1"
                    value={profile.inflationRate || ''}
                    onFocus={e => e.target.select()}
                    onChange={e => handleInputChange('inflationRate', e.target.value === '' ? 0 : parseFloat(e.target.value) || 0)}
                    className="w-full bg-[var(--surface-subtle)] border border-[var(--border-main)] rounded-xl px-3 py-2 text-xs font-semibold text-[var(--text-primary)] font-numeric focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-[var(--text-secondary)] font-medium flex items-center mb-1">
                  <span>Post-Ret. Return</span>
                  <InfoCloud title="Post-Retirement Return" text="The interest rate your saved money earns each year after you stop working." />
                </label>
                <div className="relative">
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)] font-medium">%</span>
                  <input
                    type="number"
                    step="0.1"
                    value={profile.postRetirementReturn || ''}
                    onFocus={e => e.target.select()}
                    onChange={e => handleInputChange('postRetirementReturn', e.target.value === '' ? 0 : parseFloat(e.target.value) || 0)}
                    className="w-full bg-[var(--surface-subtle)] border border-[var(--border-main)] rounded-xl px-3 py-2 text-xs font-semibold text-[var(--text-primary)] font-numeric focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Investment CAGR & Step-up Rate */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-[var(--text-secondary)] font-medium flex items-center mb-1">
                  <span>Pre-Ret. Return (CAGR)</span>
                  <InfoCloud title="Pre-Retirement Return" text="The annual percentage profit your investments make while you are working." />
                </label>
                <div className="relative">
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)] font-medium">%</span>
                  <input
                    type="number"
                    step="0.1"
                    value={profile.investmentCagr || ''}
                    onFocus={e => e.target.select()}
                    onChange={e => handleInputChange('investmentCagr', e.target.value === '' ? 0 : parseFloat(e.target.value) || 0)}
                    className="w-full bg-[var(--surface-subtle)] border border-[var(--border-main)] rounded-xl px-3 py-2 text-xs font-semibold text-[var(--text-primary)] font-numeric focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-[var(--text-secondary)] font-medium flex items-center mb-1">
                  <span>Annual Step-Up</span>
                  <InfoCloud title="Annual Step-Up" text="How much extra money you add to your monthly savings each year as your income grows." />
                </label>
                <div className="relative">
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)] font-medium">%</span>
                  <input
                    type="number"
                    step="0.1"
                    value={profile.stepUpPercentage || ''}
                    onFocus={e => e.target.select()}
                    onChange={e => handleInputChange('stepUpPercentage', e.target.value === '' ? 0 : parseFloat(e.target.value) || 0)}
                    className="w-full bg-[var(--surface-subtle)] border border-[var(--border-main)] rounded-xl px-3 py-2 text-xs font-semibold text-[var(--text-primary)] font-numeric focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Life Goals Manager Section */}
        <div className="ui-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-main)] pb-3">
            <div>
              <h3 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">Specific Life Goals</h3>
              <p className="text-[11px] text-[var(--text-muted)]">Major milestones (Education, Home, Weddings)</p>
            </div>
            <button
              onClick={() => setShowGoalModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600/10 text-blue-500 hover:bg-blue-600/20 text-xs font-semibold border border-blue-500/20 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Goal</span>
            </button>
          </div>

          <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
            {goals.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] italic py-3 text-center">No specific life goals added yet.</p>
            ) : (
              goals.map(g => (
                <div key={g.id} className="flex items-center justify-between p-3 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-main)] gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h4 className="text-xs font-bold text-[var(--text-primary)]">{g.name}</h4>
                      <span className="px-1.5 py-0.5 rounded bg-blue-600/10 text-blue-500 text-[10px] font-bold">
                        {g.yearsAway} yrs away
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)] font-numeric mt-0.5">
                      {formatINR(g.currentCost)} present → <span className="font-bold text-emerald-500">{formatINR(g.futureValue)}</span> ({g.inflationRate}% inf)
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-[10px] text-[var(--text-muted)] block">Goal SIP ({g.yearsAway} yrs)</span>
                      <span className="text-xs font-extrabold text-blue-500 font-numeric">
                        {formatINR(g.monthlySip || 0)}/mo
                      </span>
                    </div>

                    <button
                      onClick={() => handleRemoveGoal(g.id)}
                      className="p-1 text-[var(--text-muted)] hover:text-rose-500 transition-colors"
                      title="Remove Goal"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}

          </div>
        </div>
      </div>

      {/* Right Column: Calculated Results Cards */}
      <div className="lg:col-span-7 space-y-6">
        {/* Top Feature Key Highlight Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Retirement Corpus Card */}
          <div className="ui-card rounded-2xl p-6 border-l-4 border-l-blue-600">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider flex items-center">
                <span>Required Retirement Corpus</span>
                <InfoCloud title="Retirement Corpus" text="The total lump sum money you need saved up on the day you retire so you can pay your living expenses for the rest of your life without working." />
              </span>
            </div>
            <h3 className="text-3xl font-extrabold text-[var(--text-primary)] tracking-tight font-numeric">
              {formatINR(summary.retirementCorpusRequired)}
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-2 font-numeric">
              Sustains {formatINR(summary.futureMonthlyExpense)}/mo for {summary.retirementDurationYears} yrs post-retirement.
            </p>
          </div>

          {/* Total Investment Corpus Card */}
          <div className="ui-card rounded-2xl p-6 border-l-4 border-l-emerald-600">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider flex items-center">
                <span>Combined Target Corpus</span>
                <InfoCloud title="Target Corpus" text="The total money needed for your retirement AND all your major life goals (like buying a house or college)." />
              </span>
            </div>
            <h3 className="text-3xl font-extrabold text-emerald-500 tracking-tight font-numeric">
              {formatINR(summary.totalTargetCorpus)}
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-2 font-numeric">
              Includes Retirement + {formatINR(summary.totalGoalsFutureValue)} for Life Goals.
            </p>
          </div>
        </div>

        {/* SIP Requirement Section */}
        <div className="ui-card rounded-2xl p-6 space-y-5">
          <div className="border-b border-[var(--border-main)] pb-3">
            <h3 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">Required Monthly Savings</h3>
            <p className="text-xs text-[var(--text-muted)]">Monthly contribution required to achieve combined target corpus</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Fixed SIP */}
            <div className="p-4 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-main)]">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-[var(--text-secondary)] flex items-center">
                  <span>Standard Fixed SIP</span>
                  <InfoCloud title="Fixed SIP" text="The exact fixed amount of money you save every month from today until retirement to reach your target corpus." />
                </span>
              </div>
              <h4 className="text-2xl font-extrabold text-[var(--text-primary)] font-numeric">
                {formatINR(summary.regularMonthlySip)} <span className="text-xs font-normal text-[var(--text-muted)]">/ mo</span>
              </h4>
              <p className="text-[11px] text-[var(--text-muted)] mt-2 font-numeric">
                Constant monthly investment for {summary.yearsToRetirement} years.
              </p>
            </div>

            {/* Step-Up SIP */}
            <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-emerald-600 flex items-center">
                  <span>Step-Up Starting SIP ({profile.stepUpPercentage}%)</span>
                  <InfoCloud title="Step-Up SIP" text="A smaller starting monthly investment that increases every year as your salary grows." />
                </span>
              </div>
              <h4 className="text-2xl font-extrabold text-emerald-600 font-numeric">
                {formatINR(summary.stepUpStartingSip)} <span className="text-xs font-normal text-emerald-600/80">/ mo</span>
              </h4>
              <p className="text-[11px] text-emerald-600/80 mt-2 font-numeric">
                Starts lower and increases by {profile.stepUpPercentage}% every year.
              </p>
            </div>
          </div>
        </div>

        {/* Emergency Fund Reserve Banner */}
        <div className="ui-card rounded-2xl p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-[var(--text-primary)] flex items-center">
                <span>Emergency Reserve</span>
                <InfoCloud title="Emergency Reserve" text="Safety money kept in a bank savings account or liquid fund to handle unexpected emergencies like medical bills or job loss." />
              </h4>
              <p className="text-[11px] text-[var(--text-secondary)] font-numeric">
                Keep {profile.emergencyFundMonths} months of living expenses in safe liquid funds or bank deposits.
              </p>
            </div>
          </div>
          <span className="text-base font-extrabold text-amber-500 font-numeric">{formatINR(summary.emergencyFundRequired)}</span>
        </div>
      </div>


      {/* Goal Add Modal */}
      {showGoalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="ui-card w-full max-w-md rounded-2xl p-6 space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">Add New Life Goal</h3>
            <form onSubmit={handleAddGoal} className="space-y-3">
              <div>
                <label className="text-xs text-[var(--text-secondary)] font-medium flex items-center mb-1">
                  <span>Goal Name</span>
                  <InfoCloud title="Goal Name" text="What you are saving for, like buying a home, car, or paying for college." />
                </label>
                <input
                  type="text"
                  required
                  value={newGoalName}
                  onChange={e => setNewGoalName(e.target.value)}
                  placeholder="e.g. House Purchase, College"
                  className="w-full bg-[var(--surface-subtle)] border border-[var(--border-main)] rounded-xl px-3 py-2 text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-xs text-[var(--text-secondary)] font-medium flex items-center mb-1">
                  <span>Present Cost (INR)</span>
                  <InfoCloud title="Present Cost" text="How much this goal costs if you bought it right today." />
                </label>
                <input
                  type="number"
                  required
                  value={newGoalCost}
                  onFocus={e => e.target.select()}
                  onChange={e => setNewGoalCost(e.target.value)}
                  className="w-full bg-[var(--surface-subtle)] border border-[var(--border-main)] rounded-xl px-3 py-2 text-xs font-semibold text-[var(--text-primary)] font-numeric focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[var(--text-secondary)] font-medium flex items-center mb-1">
                    <span>Years Away</span>
                    <InfoCloud title="Years Away" text="How many years from today until you need the money for this goal." />
                  </label>
                  <input
                    type="number"
                    required
                    value={newGoalYears}
                    onFocus={e => e.target.select()}
                    onChange={e => setNewGoalYears(e.target.value)}
                    className="w-full bg-[var(--surface-subtle)] border border-[var(--border-main)] rounded-xl px-3 py-2 text-xs font-semibold text-[var(--text-primary)] font-numeric focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-[var(--text-secondary)] font-medium flex items-center mb-1">
                    <span>Inflation Rate (%)</span>
                    <InfoCloud title="Goal Inflation" text="How fast the price of this specific goal increases each year." />
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={newGoalInf}
                    onFocus={e => e.target.select()}
                    onChange={e => setNewGoalInf(e.target.value)}
                    className="w-full bg-[var(--surface-subtle)] border border-[var(--border-main)] rounded-xl px-3 py-2 text-xs font-semibold text-[var(--text-primary)] font-numeric focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowGoalModal(false)}
                  className="px-4 py-2 rounded-xl bg-[var(--surface-subtle)] text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--surface-card)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 text-xs font-semibold text-white hover:bg-blue-500 shadow-sm"
                >
                  Add Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};



