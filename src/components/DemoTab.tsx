import React, { useState } from 'react';
import { Target, PieChart, TrendingUp, Table, Save, FolderOpen, Download, ArrowRight, HelpCircle, ShieldAlert, Sliders, Info, Sparkles, CheckCircle2 } from 'lucide-react';
import { InfoCloud } from './InfoCloud';

interface DemoTabProps {
  onStartPlanning: () => void;
}

export const DemoTab: React.FC<DemoTabProps> = ({ onStartPlanning }) => {
  const [activeToolHelp, setActiveToolHelp] = useState<'retirement' | 'portfolio'>('retirement');

  return (
    <div className="max-w-6xl mx-auto p-4 lg:p-8 space-y-6 animate-fade-in">
      {/* Tool Navigation Switcher */}
      <div className="flex flex-wrap items-center justify-center gap-2 bg-[var(--surface-subtle)] p-1.5 rounded-2xl border border-[var(--border-main)]">
        <button
          onClick={() => setActiveToolHelp('retirement')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeToolHelp === 'retirement'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-card)]'
          }`}
        >
          <Target className="w-4 h-4" />
          <span>1. SIP Calculator</span>
        </button>

        <button
          onClick={() => setActiveToolHelp('portfolio')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeToolHelp === 'portfolio'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-card)]'
          }`}
        >
          <PieChart className="w-4 h-4" />
          <span>2. Investment Manager</span>
        </button>

      </div>


      {/* TOOL 1 DEMO: RETIREMENT PLANNER */}
      {activeToolHelp === 'retirement' && (
        <div className="space-y-6">
          <div className="ui-card rounded-2xl p-6 bg-gradient-to-r from-blue-600/10 to-transparent border-blue-500/20 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">Retirement & Life Goals Dashboard</h2>
              <p className="text-xs text-[var(--text-secondary)] mt-1">Here is what the real planner dashboard looks like, with step-by-step guidance on every card.</p>
            </div>
            <button
              onClick={onStartPlanning}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-sm transition-all shrink-0"
            >
              <span>Use This Tool</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Input Card Demo */}
            <div className="lg:col-span-5 space-y-4">
              <div className="ui-card rounded-2xl p-6 space-y-4 relative border-2 border-blue-500/40">
                <div className="flex items-center justify-between border-b border-[var(--border-main)] pb-3">
                  <div className="flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-blue-500" />
                    <h3 className="text-xs font-bold text-[var(--text-primary)]">Your Details (Input Card)</h3>
                  </div>
                  <span className="text-[10px] bg-blue-600/10 text-blue-500 font-bold px-2 py-0.5 rounded-full border border-blue-500/20">
                    Step 1: Fill these
                  </span>
                </div>

                <div className="space-y-3.5 text-xs">
                  <div className="p-2.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-main)] space-y-1">
                    <div className="flex items-center justify-between font-bold">
                      <span className="text-blue-500">1. Current Age & Retirement Age</span>
                      <span className="text-[10px] text-[var(--text-muted)]">28 → 60 yrs</span>
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)]">Type how old you are today and what age you want to stop working.</p>
                  </div>

                  <div className="p-2.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-main)] space-y-1">
                    <div className="flex items-center justify-between font-bold">
                      <span className="text-blue-500">2. Monthly Living Expense</span>
                      <span className="font-numeric text-emerald-500">₹50,000 / mo</span>
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)]">How much money you spend each month right now on rent, food, and bills.</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-main)]">
                      <span className="font-bold text-[11px] text-[var(--text-primary)] block">Inflation Rate</span>
                      <span className="text-[10px] text-[var(--text-secondary)] block mt-0.5">Price increase every year (default 6%)</span>
                    </div>
                    <div className="p-2 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-main)]">
                      <span className="font-bold text-[11px] text-[var(--text-primary)] block">Pre-Ret. CAGR</span>
                      <span className="text-[10px] text-[var(--text-secondary)] block mt-0.5">Growth rate while working (default 12%)</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-main)]">
                      <span className="font-bold text-[11px] text-[var(--text-primary)] block">Post-Ret. Return</span>
                      <span className="text-[10px] text-[var(--text-secondary)] block mt-0.5">Interest earned after retirement (8%)</span>
                    </div>
                    <div className="p-2 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-main)]">
                      <span className="font-bold text-[11px] font-numeric text-emerald-500 block">Annual Step-Up</span>
                      <span className="text-[10px] text-[var(--text-secondary)] block mt-0.5">Increase savings yearly (default 10%)</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Output Cards Demo */}
            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Retirement Corpus Card */}
                <div className="ui-card rounded-2xl p-5 border-l-4 border-l-blue-600 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--text-secondary)] uppercase">Retirement Corpus Required</span>
                    <InfoCloud title="Retirement Corpus" text="The total lump sum money you need saved up on the day you retire so you can pay your living expenses for the rest of your life without working." />
                  </div>
                  <h4 className="text-2xl font-extrabold text-[var(--text-primary)] font-numeric">₹3,42,80,000</h4>
                  <p className="text-[11px] text-[var(--text-secondary)]">Puts ₹3.42 Crores in your bank when you reach age 60.</p>
                </div>

                {/* Combined Target Corpus */}
                <div className="ui-card rounded-2xl p-5 border-l-4 border-l-emerald-600 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-600 uppercase">Combined Target Corpus</span>
                    <InfoCloud title="Target Corpus" text="The total money needed for your retirement AND all your major life goals (like buying a house or college)." />
                  </div>
                  <h4 className="text-2xl font-extrabold text-emerald-500 font-numeric">₹5,18,00,000</h4>
                  <p className="text-[11px] text-[var(--text-secondary)]">Includes Retirement + ₹1.75 Cr for Life Goals.</p>
                </div>
              </div>

              {/* Monthly Savings Options */}
              <div className="ui-card rounded-2xl p-5 space-y-3">
                <h4 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">Required Monthly Savings Options</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-main)]">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[var(--text-primary)]">Option A: Fixed SIP</span>
                      <InfoCloud title="Fixed SIP" text="The exact fixed amount of money you save every month from today until retirement to reach your target corpus." />
                    </div>
                    <span className="text-xl font-extrabold text-[var(--text-primary)] font-numeric block mt-1">₹28,450 <span className="text-xs font-normal text-[var(--text-muted)]">/mo</span></span>
                    <p className="text-[10px] text-[var(--text-secondary)] mt-1">Same fixed amount every month for 32 years.</p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-emerald-600">Option B: Step-Up SIP (Smart)</span>
                      <InfoCloud title="Step-Up SIP" text="A smaller starting monthly investment that increases every year as your salary grows." />
                    </div>
                    <span className="text-xl font-extrabold text-emerald-600 font-numeric block mt-1">₹14,200 <span className="text-xs font-normal text-emerald-600/80">/mo</span></span>
                    <p className="text-[10px] text-emerald-600/80 mt-1">Starts 50% lower and grows 10% each year.</p>
                  </div>
                </div>
              </div>

              {/* Emergency Reserve */}
              <div className="ui-card rounded-2xl p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
                    <ShieldAlert className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-[var(--text-primary)] flex items-center">
                      <span>Emergency Reserve</span>
                      <InfoCloud title="Emergency Reserve" text="Safety money kept in a bank savings account or liquid fund to handle unexpected emergencies like medical bills or job loss." />
                    </h5>
                    <p className="text-[10px] text-[var(--text-secondary)] font-numeric">6 Months of expenses saved safely in the bank.</p>
                  </div>
                </div>
                <span className="text-sm font-extrabold text-amber-500 font-numeric">₹3,00,000</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TOOL 2 DEMO: PORTFOLIO ALLOCATOR */}
      {activeToolHelp === 'portfolio' && (
        <div className="space-y-6">
          <div className="ui-card rounded-2xl p-6 bg-gradient-to-r from-indigo-600/10 to-transparent border-indigo-500/20 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">Investment Portfolio & Fund Allocation Dashboard</h2>
              <p className="text-xs text-[var(--text-secondary)] mt-1">Here is how to set your monthly budget, pick risk profiles, and split your funds.</p>
            </div>
            <button
              onClick={onStartPlanning}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-sm transition-all shrink-0"
            >
              <span>Use This Tool</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-4">
              <div className="ui-card rounded-2xl p-6 space-y-4">
                <h3 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider border-b border-[var(--border-main)] pb-3">
                  Capital & Risk Controls
                </h3>

                <div className="p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-main)] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--text-primary)]">Monthly Budget Slider</span>
                    <span className="font-bold text-blue-500 font-numeric text-xs">₹25,000 / mo</span>
                  </div>
                  <div className="w-full h-2 bg-blue-600/20 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 w-1/2"></div>
                  </div>
                  <p className="text-[10px] text-[var(--text-secondary)]">Drag the slider to set total monthly savings.</p>
                </div>

                <div className="p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-main)] space-y-2">
                  <span className="text-xs font-bold text-[var(--text-primary)] block">Risk Profile Selector</span>
                  <div className="grid grid-cols-3 gap-1.5 text-center text-[11px]">
                    <span className="py-1.5 rounded-lg border border-[var(--border-main)] text-[var(--text-secondary)]">Conservative</span>
                    <span className="py-1.5 rounded-lg bg-blue-600 text-white font-bold">Moderate</span>
                    <span className="py-1.5 rounded-lg border border-[var(--border-main)] text-[var(--text-secondary)]">Aggressive</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="ui-card rounded-2xl p-6 space-y-4">
                <h3 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider border-b border-[var(--border-main)] pb-3">
                  Expected Return & Fund Allocation
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-main)] space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[var(--text-primary)]">Weighted Return</span>
                      <InfoCloud title="Weighted Return" text="The average yearly percentage profit earned by your whole mix of mutual funds and stocks combined." />
                    </div>
                    <span className="text-xl font-bold text-emerald-500 font-numeric block">14.2% CAGR</span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-main)] space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[var(--text-primary)]">Est. Sharpe Ratio</span>
                      <InfoCloud title="Sharpe Ratio" text="A score that measures how much extra profit your portfolio earns for every bit of financial risk you take. Higher is better!" />
                    </div>
                    <span className="text-xl font-bold text-blue-500 font-numeric block">1.45</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-main)] space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>Fund Breakdown Strategy</span>
                    <span className="text-blue-500">70% Core + 30% Satellite</span>
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    70% goes into safe Index Funds (Nifty 50). 30% goes into Small-Caps and Stocks for extra profit.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

