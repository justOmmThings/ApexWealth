import React, { useState } from 'react';
import { StepUpScheduleRow, PortfolioItem } from '../types/planner';
import { Table, Search } from 'lucide-react';

interface MasterGridTabProps {
  schedule: StepUpScheduleRow[];
  portfolioItems: PortfolioItem[];
  monthlyBudget: number;
  onExport: () => void;
}

export const MasterGridTab: React.FC<MasterGridTabProps> = ({
  schedule,
  portfolioItems,
  monthlyBudget,
  onExport
}) => {
  const [viewMode, setViewMode] = useState<'schedule' | 'portfolio'>('schedule');
  const [searchTerm, setSearchTerm] = useState('');

  const formatINR = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  const filteredSchedule = schedule.filter(s =>
    s.year.toString().includes(searchTerm) || s.age.toString().includes(searchTerm)
  );

  const filteredPortfolio = portfolioItems.filter(i =>
    i.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 lg:p-8 space-y-6">
      <div className="ui-card rounded-2xl p-6 space-y-5">
        {/* Header & Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-main)] pb-4">
          <div className="flex items-center gap-2">
            <Table className="w-4 h-4 text-blue-500" />
            <div>
              <h2 className="text-sm font-bold text-[var(--text-primary)]">Financial Model Ledger</h2>
              <p className="text-xs text-[var(--text-muted)] font-numeric">Inspect full 30-year step-up projection and asset holdings data</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* View Switcher */}
            <div className="flex items-center gap-1 bg-[var(--surface-subtle)] p-1 rounded-xl border border-[var(--border-main)]">
              <button
                onClick={() => setViewMode('schedule')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  viewMode === 'schedule' ? 'bg-blue-600 text-white shadow-sm' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                30-Year Step-Up Schedule
              </button>
              <button
                onClick={() => setViewMode('portfolio')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  viewMode === 'portfolio' ? 'bg-blue-600 text-white shadow-sm' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Portfolio Asset Grid
              </button>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                placeholder="Filter rows..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="bg-[var(--surface-subtle)] border border-[var(--border-main)] rounded-xl pl-8 pr-3 py-1.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Data Sheet Table */}
        <div className="overflow-x-auto rounded-xl border border-[var(--border-main)] max-h-[500px]">
          {viewMode === 'schedule' ? (
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 bg-[var(--surface-subtle)] text-[var(--text-primary)] font-bold border-b border-[var(--border-main)]">
                <tr>
                  <th className="py-3 px-4">Year</th>
                  <th className="py-3 px-4">Age</th>
                  <th className="py-3 px-4 text-right">Monthly SIP</th>
                  <th className="py-3 px-4 text-right">Annual Invested</th>
                  <th className="py-3 px-4 text-right">Interest Earned</th>
                  <th className="py-3 px-4 text-right">Year-End Corpus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-main)] text-[var(--text-primary)] font-numeric">
                {filteredSchedule.map(s => (
                  <tr key={s.year} className="hover:bg-[var(--surface-subtle)] transition-colors">
                    <td className="py-2.5 px-4 font-semibold text-blue-500">Yr {s.year}</td>
                    <td className="py-2.5 px-4 text-[var(--text-secondary)]">{s.age} yrs</td>
                    <td className="py-2.5 px-4 text-right">{formatINR(s.monthlySip)}</td>
                    <td className="py-2.5 px-4 text-right text-[var(--text-secondary)]">{formatINR(s.annualInvested)}</td>
                    <td className="py-2.5 px-4 text-right text-emerald-500 font-medium">{formatINR(s.interestEarned)}</td>
                    <td className="py-2.5 px-4 text-right font-bold text-[var(--text-primary)] bg-[var(--surface-subtle)]/40">{formatINR(s.yearEndCorpus)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 bg-[var(--surface-subtle)] text-[var(--text-primary)] font-bold border-b border-[var(--border-main)]">
                <tr>
                  <th className="py-3 px-4">Holding Name</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Time Horizon</th>
                  <th className="py-3 px-4">Bucket Strategy</th>
                  <th className="py-3 px-4 text-right">Allocation %</th>
                  <th className="py-3 px-4 text-right">Expected CAGR %</th>
                  <th className="py-3 px-4 text-right">Monthly Investment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-main)] text-[var(--text-primary)] font-numeric">
                {filteredPortfolio.map(item => {
                  const monthlyAmt = monthlyBudget * (item.allocationPct / 100);
                  return (
                    <tr key={item.id} className="hover:bg-[var(--surface-subtle)] transition-colors">
                      <td className="py-2.5 px-4 font-bold text-[var(--text-primary)]">{item.name}</td>
                      <td className="py-2.5 px-4 text-[var(--text-secondary)]">{item.category}</td>
                      <td className="py-2.5 px-4 text-[var(--text-secondary)]">{item.horizon}</td>
                      <td className="py-2.5 px-4 font-medium text-blue-500">{item.bucketType}</td>
                      <td className="py-2.5 px-4 text-right font-semibold text-[var(--text-primary)]">{item.allocationPct}%</td>
                      <td className="py-2.5 px-4 text-right font-semibold text-emerald-500">{item.expectedCagr}%</td>
                      <td className="py-2.5 px-4 text-right font-bold text-[var(--text-primary)] bg-[var(--surface-subtle)]/40">{formatINR(monthlyAmt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

