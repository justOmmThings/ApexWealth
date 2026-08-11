import React, { useState } from 'react';
import { PortfolioItem } from '../types/planner';
import { Plus, Trash2, PieChart, Sparkles, CheckCircle2, RotateCcw } from 'lucide-react';
import { InfoCloud } from './InfoCloud';

interface PortfolioTabProps {
  portfolioItems: PortfolioItem[];
  setPortfolioItems: React.Dispatch<React.SetStateAction<PortfolioItem[]>>;
  monthlyBudget: number;
  setMonthlyBudget: (val: number) => void;
  riskProfile: string;
  setRiskProfile: (val: string) => void;
  riskFreeRate: number;
}

interface TableRowItem {
  id: string;
  assetClass: 'Equity' | 'Debt' | 'Gold' | 'Hybrid';
  category: string;
  fundName: string;
  actualReturn: number;
  allocationPct: number;
}

export const PortfolioTab: React.FC<PortfolioTabProps> = ({
  monthlyBudget,
  setMonthlyBudget,
}) => {
  // Goal parameters (matching Google Sheet top inputs)
  const [goalName, setGoalName] = useState<string>('Child Education');
  const [yearsAway, setYearsAway] = useState<number>(20);

  // Default rows matching the exact user's Google Sheet (gid=715328476)
  const [rows, setRows] = useState<TableRowItem[]>([
    { id: '1', assetClass: 'Equity', category: 'Large Cap', fundName: 'Canara Robeco Blue Chip fund', actualReturn: 14, allocationPct: 25 },
    { id: '2', assetClass: 'Equity', category: 'Large & Mid Cap', fundName: 'Axis Growth Opportunities Fund', actualReturn: 22, allocationPct: 15 },
    { id: '3', assetClass: 'Equity', category: 'Flexi Cap', fundName: 'Parag Parikh Flexi Cap Fund', actualReturn: 17, allocationPct: 15 },
    { id: '4', assetClass: 'Equity', category: 'Mid Cap', fundName: 'Axis Mid Cap Fund', actualReturn: 20, allocationPct: 10 },
    { id: '5', assetClass: 'Debt', category: 'Short Term Debt Fund', fundName: 'HDFC Short Term Debt Fund', actualReturn: 7.5, allocationPct: 20 },
    { id: '6', assetClass: 'Gold', category: 'SGB/Gold BeEs', fundName: 'SGB / Gold BeEs', actualReturn: 5, allocationPct: 15 }
  ]);

  // Sync monthly budget with default 10000 if 0
  const activeSipAmount = monthlyBudget > 0 ? monthlyBudget : 10000;

  const [activePreset, setActivePreset] = useState<'conservative' | 'moderate' | 'aggressive'>('conservative');

  // Preset Plans (matching Google Sheet models)
  const loadPresetPlan = (planType: 'conservative' | 'moderate' | 'aggressive') => {
    setActivePreset(planType);
    if (planType === 'conservative') {
      setGoalName('Child Education');
      setYearsAway(20);
      setMonthlyBudget(10000);
      setRows([
        { id: '1', assetClass: 'Equity', category: 'Large Cap', fundName: 'Canara Robeco Blue Chip Fund', actualReturn: 9.5, allocationPct: 25 },
        { id: '2', assetClass: 'Equity', category: 'Flexi Cap', fundName: 'Parag Parikh Flexi Cap Fund', actualReturn: 11, allocationPct: 20 },
        { id: '3', assetClass: 'Debt', category: 'Short Term Debt Fund', fundName: 'HDFC Short Term Debt Fund', actualReturn: 6.5, allocationPct: 35 },
        { id: '4', assetClass: 'Gold', category: 'SGB / Gold BeEs', fundName: 'SGB / Gold BeEs', actualReturn: 5.75, allocationPct: 20 }
      ]);
    } else if (planType === 'moderate') {
      setGoalName('Retirement Corpus');
      setYearsAway(25);
      setMonthlyBudget(25000);
      setRows([
        { id: '1', assetClass: 'Equity', category: 'Nifty 50 Index', fundName: 'UTI Nifty 50 Index Fund', actualReturn: 12.5, allocationPct: 35 },
        { id: '2', assetClass: 'Equity', category: 'Flexi Cap', fundName: 'Parag Parikh Flexi Cap Fund', actualReturn: 15, allocationPct: 30 },
        { id: '3', assetClass: 'Equity', category: 'Small Cap', fundName: 'Nippon India Small Cap Fund', actualReturn: 18.5, allocationPct: 20 },
        { id: '4', assetClass: 'Debt', category: 'Corporate Bond', fundName: 'ICICI Pru Corporate Bond Fund', actualReturn: 9.5, allocationPct: 15 }
      ]);
    } else if (planType === 'aggressive') {
      setGoalName('Wealth Creation');
      setYearsAway(15);
      setMonthlyBudget(50000);
      setRows([
        { id: '1', assetClass: 'Equity', category: 'Small Cap', fundName: 'Quant Small Cap Fund', actualReturn: 25, allocationPct: 35 },
        { id: '2', assetClass: 'Equity', category: 'Mid Cap', fundName: 'Motilal Oswal Midcap Fund', actualReturn: 21, allocationPct: 30 },
        { id: '3', assetClass: 'Equity', category: 'Flexi Cap', fundName: 'JM Flexi Cap Fund', actualReturn: 17, allocationPct: 25 },
        { id: '4', assetClass: 'Gold', category: 'SGB / Gold ETF', fundName: 'Gold BeES', actualReturn: 7, allocationPct: 10 }
      ]);
    }
  };


  // Calculations
  const totalAllocationPct = rows.reduce((sum, r) => sum + r.allocationPct, 0);

  // Allocation Based Return = Sum of (Actual Return * Allocation %)
  const totalWeightedReturn = rows.reduce((sum, r) => {
    const weighted = r.actualReturn * (r.allocationPct / 100);
    return sum + weighted;
  }, 0);

  // Calculate Projected Future Corpus using SIP formula
  const r = totalWeightedReturn / 100 / 12;
  const n = yearsAway * 12;
  const projectedCorpus = r > 0 && n > 0
    ? activeSipAmount * ((Math.pow(1 + r, n) - 1) / r) * (1 + r)
    : 0;

  // Row Change Handler
  const handleUpdateRow = (id: string, field: keyof TableRowItem, value: any) => {
    setRows(prev => prev.map(row => {
      if (row.id === id) {
        return { ...row, [field]: value };
      }
      return row;
    }));
  };

  const handleAddRow = () => {
    const newRow: TableRowItem = {
      id: Date.now().toString(),
      assetClass: 'Equity',
      category: 'Flexi Cap',
      fundName: 'New Mutual Fund',
      actualReturn: 15,
      allocationPct: 10
    };
    setRows(prev => [...prev, newRow]);
  };

  const handleRemoveRow = (id: string) => {
    setRows(prev => prev.filter(r => r.id !== id));
  };

  const formatINR = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="max-w-6xl mx-auto p-4 lg:p-8 space-y-6 animate-fade-in">
      {/* Preset Plan Loader Bar */}
      <div className="ui-card rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 bg-gradient-to-r from-blue-600/10 via-emerald-600/10 to-transparent border-blue-500/20">
        <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
          <Sparkles className="w-4 h-4 text-blue-500" />
          <span>Preset Plan Templates:</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => loadPresetPlan('conservative')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activePreset === 'conservative'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-[var(--surface-subtle)] hover:bg-[var(--surface-card)] text-[var(--text-primary)] border border-[var(--border-main)]'
            }`}
          >
            {activePreset === 'conservative' && <CheckCircle2 className="w-3.5 h-3.5" />}
            <span>Conservative Plan (8%)</span>
          </button>

          <button
            onClick={() => loadPresetPlan('moderate')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activePreset === 'moderate'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-[var(--surface-subtle)] hover:bg-[var(--surface-card)] text-[var(--text-primary)] border border-[var(--border-main)]'
            }`}
          >
            {activePreset === 'moderate' && <CheckCircle2 className="w-3.5 h-3.5" />}
            <span>Moderate Plan (14%)</span>
          </button>

          <button
            onClick={() => loadPresetPlan('aggressive')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activePreset === 'aggressive'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-[var(--surface-subtle)] hover:bg-[var(--surface-card)] text-[var(--text-primary)] border border-[var(--border-main)]'
            }`}
          >
            {activePreset === 'aggressive' && <CheckCircle2 className="w-3.5 h-3.5" />}
            <span>Aggressive Plan (20%)</span>
          </button>
        </div>


      </div>

      {/* Top 3 Input Parameters Cards (Matching Rows 12-14 of Spreadsheet) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Goal Name Input */}
        <div className="ui-card rounded-2xl p-5 space-y-2 border-l-4 border-l-blue-500">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-[var(--text-secondary)] uppercase">What is your Goal?</label>
            <InfoCloud title="Goal Reference" text="The purpose of this investment plan, e.g. Child Education, Retirement, or Buying a House." />
          </div>
          <input
            type="text"
            value={goalName}
            onChange={e => setGoalName(e.target.value)}
            className="w-full bg-[var(--surface-subtle)] border border-[var(--border-main)] rounded-xl px-3.5 py-2 text-xs font-bold text-[var(--text-primary)] focus:outline-none focus:border-blue-500"
          />
          <p className="text-[10px] text-[var(--text-muted)] italic">Just for reference! You can change this anytime.</p>
        </div>

        {/* Years Away Input */}
        <div className="ui-card rounded-2xl p-5 space-y-2 border-l-4 border-l-indigo-500">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-[var(--text-secondary)] uppercase">Years Away is your Goal?</label>
            <InfoCloud title="Time Horizon" text="How many years from today until you need the money for your goal." />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="1"
              max="50"
              value={yearsAway || ''}
              onFocus={e => e.target.select()}
              onChange={e => setYearsAway(e.target.value === '' ? 0 : Number(e.target.value))}
              className="w-full bg-[var(--surface-subtle)] border border-[var(--border-main)] rounded-xl px-3.5 py-2 text-xs font-bold text-[var(--text-primary)] font-numeric focus:outline-none focus:border-indigo-500"
            />
            <span className="text-xs font-bold text-[var(--text-secondary)]">Years</span>
          </div>
          <p className="text-[10px] text-emerald-500 font-semibold">This is a good place to invest!</p>
        </div>

        {/* SIP Amount Input */}
        <div className="ui-card rounded-2xl p-5 space-y-2 border-l-4 border-l-emerald-500">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-emerald-600 uppercase">Monthly SIP Amount to Invest</label>
            <InfoCloud title="Monthly Investment" text="The total money you invest across all funds every month." />
          </div>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[var(--text-muted)]">₹</span>
            <input
              type="number"
              min="500"
              step="500"
              value={activeSipAmount || ''}
              onFocus={e => e.target.select()}
              onChange={e => setMonthlyBudget(e.target.value === '' ? 0 : Number(e.target.value))}
              className="w-full bg-[var(--surface-subtle)] border border-[var(--border-main)] rounded-xl pl-8 pr-3.5 py-2 text-xs font-extrabold text-emerald-500 font-numeric focus:outline-none focus:border-emerald-500"
            />
          </div>
          <p className="text-[10px] text-[var(--text-muted)]">Total monthly capital split across your asset table below.</p>
        </div>
      </div>

      {/* Main Allocation Table (Matching Spreadsheet Grid) */}
      <div className="ui-card rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-main)] pb-4">
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
              <PieChart className="w-4 h-4 text-blue-500" />
              <span>Asset Allocation Table</span>
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">Exact asset classes, categories, fund names, returns, and SIP split.</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleAddRow}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 text-white hover:bg-blue-500 text-xs font-bold shadow-sm transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Fund Row</span>
            </button>
          </div>
        </div>

        {/* Spreadsheet Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-main)] text-[var(--text-secondary)] uppercase tracking-wider font-semibold text-[11px]">
                <th className="py-3 px-3 min-w-[110px]">Asset Class</th>
                <th className="py-3 px-3 min-w-[130px]">Category</th>
                <th className="py-3 px-3 min-w-[200px]">Fund Name</th>
                <th className="py-3 px-3 min-w-[100px] text-right">Actual Return</th>
                <th className="py-3 px-3 min-w-[100px] text-right">Allocation</th>
                <th className="py-3 px-3 min-w-[120px] text-right flex items-center justify-end">
                  <span>SIP Amount</span>
                  <InfoCloud title="SIP Amount" text="Calculated as Total SIP × Allocation %" />
                </th>
                <th className="py-3 px-3 min-w-[140px] text-right">
                  <span className="flex items-center justify-end">
                    <span>Allocation Based Return</span>
                    <InfoCloud title="Allocation Return" text="Calculated as Actual Return × Allocation %" />
                  </span>
                </th>
                <th className="py-3 px-2 w-10 text-center"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-main)] text-[var(--text-primary)] font-numeric">
              {rows.map((row) => {
                const rowSipAmount = activeSipAmount * (row.allocationPct / 100);
                const rowAllocationReturn = row.actualReturn * (row.allocationPct / 100);

                return (
                  <tr key={row.id} className="hover:bg-[var(--surface-subtle)] transition-colors">
                    {/* Asset Class */}
                    <td className="py-2.5 px-3">
                      <select
                        value={row.assetClass}
                        onChange={e => handleUpdateRow(row.id, 'assetClass', e.target.value)}
                        className="w-full bg-[var(--surface-subtle)] border border-[var(--border-main)] rounded-lg px-2 py-1 text-xs font-semibold text-[var(--text-primary)] focus:outline-none"
                      >
                        <option value="Equity">Equity</option>
                        <option value="Debt">Debt</option>
                        <option value="Gold">Gold</option>
                        <option value="Hybrid">Hybrid</option>
                      </select>
                    </td>

                    {/* Category */}
                    <td className="py-2.5 px-3">
                      <input
                        type="text"
                        value={row.category}
                        onChange={e => handleUpdateRow(row.id, 'category', e.target.value)}
                        className="w-full bg-[var(--surface-subtle)] border border-[var(--border-main)] rounded-lg px-2 py-1 text-xs font-medium text-[var(--text-primary)] focus:outline-none"
                      />
                    </td>

                    {/* Fund Name */}
                    <td className="py-2.5 px-3">
                      <input
                        type="text"
                        value={row.fundName}
                        onChange={e => handleUpdateRow(row.id, 'fundName', e.target.value)}
                        className="w-full bg-[var(--surface-subtle)] border border-[var(--border-main)] rounded-lg px-2 py-1 text-xs font-bold text-[var(--text-primary)] focus:outline-none"
                      />
                    </td>

                    {/* Actual Return (%) */}
                    <td className="py-2.5 px-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <input
                          type="number"
                          step="0.1"
                          value={row.actualReturn || ''}
                          onFocus={e => e.target.select()}
                          onChange={e => handleUpdateRow(row.id, 'actualReturn', e.target.value === '' ? 0 : Number(e.target.value))}
                          className="w-16 bg-[var(--surface-subtle)] border border-[var(--border-main)] rounded-lg px-2 py-1 text-xs font-bold text-right text-[var(--text-primary)] focus:outline-none"
                        />
                        <span className="text-xs text-[var(--text-muted)]">%</span>
                      </div>
                    </td>

                    {/* Allocation (%) */}
                    <td className="py-2.5 px-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <input
                          type="number"
                          step="1"
                          value={row.allocationPct || ''}
                          onFocus={e => e.target.select()}
                          onChange={e => handleUpdateRow(row.id, 'allocationPct', e.target.value === '' ? 0 : Number(e.target.value))}
                          className="w-16 bg-[var(--surface-subtle)] border border-[var(--border-main)] rounded-lg px-2 py-1 text-xs font-extrabold text-right text-blue-500 focus:outline-none"
                        />
                        <span className="text-xs text-[var(--text-muted)]">%</span>
                      </div>
                    </td>

                    {/* Calculated SIP Amount */}
                    <td className="py-2.5 px-3 text-right font-bold text-[var(--text-primary)]">
                      {formatINR(rowSipAmount)}
                    </td>

                    {/* Calculated Allocation Based Return */}
                    <td className="py-2.5 px-3 text-right font-bold text-emerald-500">
                      {rowAllocationReturn.toFixed(2)}%
                    </td>

                    {/* Action */}
                    <td className="py-2.5 px-2 text-center">
                      <button
                        onClick={() => handleRemoveRow(row.id)}
                        className="p-1 text-[var(--text-muted)] hover:text-rose-500 transition-colors"
                        title="Delete row"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>

            {/* Total Row (Matching Spreadsheet Row 24) */}
            <tfoot>
              <tr className="border-t-2 border-[var(--border-main)] bg-[var(--surface-subtle)] font-bold">
                <td colSpan={4} className="py-3.5 px-3 text-xs uppercase tracking-wider text-[var(--text-primary)]">
                  Total
                </td>
                <td className={`py-3.5 px-3 text-right text-xs font-extrabold ${totalAllocationPct === 100 ? 'text-emerald-500' : 'text-amber-500'}`}>
                  {totalAllocationPct}%
                </td>
                <td className="py-3.5 px-3 text-right text-xs font-extrabold text-[var(--text-primary)]">
                  {formatINR(activeSipAmount)}
                </td>
                <td className="py-3.5 px-3 text-right text-sm font-extrabold text-emerald-500">
                  {totalWeightedReturn.toFixed(2)}%
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Target Projected Wealth Summary Banner */}
      <div className="ui-card rounded-2xl p-6 bg-gradient-to-r from-emerald-600/10 via-blue-600/10 to-transparent border-emerald-500/20 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">
            Projected Goal Corpus ({goalName})
          </span>
          <h3 className="text-2xl lg:text-3xl font-extrabold text-[var(--text-primary)] font-numeric mt-1">
            {formatINR(projectedCorpus)}
          </h3>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Investing <span className="font-numeric font-bold text-[var(--text-primary)]">{formatINR(activeSipAmount)}/mo</span> for {yearsAway} years @ <span className="font-numeric font-bold text-emerald-500">{totalWeightedReturn.toFixed(2)}% Portfolio Return</span>.
          </p>
        </div>

        <button
          onClick={() => loadPresetPlan('conservative')}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md transition-all shrink-0"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset to Conservative Plan</span>
        </button>

      </div>
    </div>
  );
};
