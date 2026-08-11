import React from 'react';
import { StepUpScheduleRow, PortfolioItem } from '../types/planner';
import { calculatePortfolioMetrics } from '../utils/calculations';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, BarChart, Bar
} from 'recharts';
import { TrendingUp, PieChart as PieIcon, BarChart3 } from 'lucide-react';

interface AnalyticsTabProps {
  schedule: StepUpScheduleRow[];
  portfolioItems: PortfolioItem[];
  monthlyBudget: number;
  riskFreeRate: number;
}

export const AnalyticsTab: React.FC<AnalyticsTabProps> = ({
  schedule,
  portfolioItems,
  monthlyBudget,
  riskFreeRate
}) => {
  const metrics = calculatePortfolioMetrics(portfolioItems, monthlyBudget, riskFreeRate);

  // Format data for growth chart
  const growthData = schedule.map(s => ({
    year: `Yr ${s.year}`,
    age: s.age,
    Invested: Math.round(s.annualInvested * s.year),
    Corpus: Math.round(s.yearEndCorpus),
    Interest: Math.round(s.yearEndCorpus - (s.annualInvested * s.year))
  }));

  // Pie chart data for Core vs Satellite
  const pieData = Object.entries(metrics.bucketBreakdown)
    .filter(([_, val]) => val > 0)
    .map(([key, val]) => ({ name: key, value: val }));

  const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444'];

  // Bar chart data for Horizon Breakdown
  const barData = Object.entries(metrics.horizonBreakdown).map(([key, val]) => ({
    horizon: key,
    allocation: val
  }));

  const formatLakhs = (val: number) => {
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(1)} L`;
    return `₹${val.toLocaleString('en-IN')}`;
  };

  return (
    <div className="p-4 lg:p-8 space-y-6 animate-fade-in">
      {/* Chart 1: 30-Year Compounding Growth */}
      <div className="ui-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--border-main)] pb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-500" />
            <div>
              <h2 className="text-sm font-bold text-[var(--text-primary)]">30-Year Step-Up Wealth Accumulation</h2>
              <p className="text-xs text-[var(--text-secondary)]">Invested Capital vs Total Compounding Wealth</p>
            </div>
          </div>
          <span className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
            Compounding Projection
          </span>
        </div>

        <div className="h-80 w-full pt-4 font-numeric">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={growthData} margin={{ top: 10, right: 30, left: 20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorCorpus" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.35}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.02}/>
                </linearGradient>
                <linearGradient id="colorInvested" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.35}/>
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-strong)" strokeOpacity={0.6} />
              <XAxis dataKey="year" tick={{ fill: 'var(--text-secondary)', fontSize: 11, fontWeight: 500 }} axisLine={{ stroke: 'var(--border-strong)' }} />
              <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 11, fontWeight: 500 }} axisLine={{ stroke: 'var(--border-strong)' }} tickFormatter={formatLakhs} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--surface-card)',
                  borderColor: 'var(--border-strong)',
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.4)',
                  padding: '12px 16px'
                }}
                labelStyle={{ color: 'var(--text-secondary)', fontSize: '11px', fontWeight: 600, marginBottom: '6px' }}
                itemStyle={{ color: 'var(--text-primary)', fontSize: '12px', fontWeight: 600 }}
                formatter={(value: any) => [formatLakhs(Number(value)), '']}
              />
              <Area type="monotone" dataKey="Corpus" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCorpus)" name="Total Wealth Corpus" />
              <Area type="monotone" dataKey="Invested" stroke="#2563eb" strokeWidth={2} fillOpacity={1} fill="url(#colorInvested)" name="Cumulative Invested" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Grid for Pie and Bar charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Core vs Satellite Donut Chart */}
        <div className="ui-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-[var(--border-main)] pb-3">
            <PieIcon className="w-4 h-4 text-blue-500" />
            <h3 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">Core vs Satellite Strategy</h3>
          </div>

          <div className="h-64 w-full font-numeric">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--surface-card)',
                    borderColor: 'var(--border-strong)',
                    borderRadius: '8px',
                    padding: '8px 12px'
                  }}
                  labelStyle={{ color: 'var(--text-secondary)', fontSize: '11px', fontWeight: 600 }}
                  itemStyle={{ color: 'var(--text-primary)', fontSize: '12px', fontWeight: 600 }}
                  formatter={(val: any) => [`${val}%`, 'Allocation']}
                />
                <Legend formatter={(value) => <span className="text-xs font-semibold text-[var(--text-primary)]">{value}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Time Horizon Bar Chart */}
        <div className="ui-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-[var(--border-main)] pb-3">
            <BarChart3 className="w-4 h-4 text-blue-500" />
            <h3 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">Time Horizon Breakdown</h3>
          </div>

          <div className="h-64 w-full pt-2 font-numeric">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-strong)" strokeOpacity={0.6} />
                <XAxis dataKey="horizon" tick={{ fill: 'var(--text-secondary)', fontSize: 11, fontWeight: 500 }} axisLine={{ stroke: 'var(--border-strong)' }} />
                <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 11, fontWeight: 500 }} axisLine={{ stroke: 'var(--border-strong)' }} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--surface-card)',
                    borderColor: 'var(--border-strong)',
                    borderRadius: '8px',
                    padding: '8px 12px'
                  }}
                  labelStyle={{ color: 'var(--text-secondary)', fontSize: '11px', fontWeight: 600 }}
                  itemStyle={{ color: 'var(--text-primary)', fontSize: '12px', fontWeight: 600 }}
                  formatter={(val: any) => [`${val}%`, 'Allocation']}
                />
                <Bar dataKey="allocation" fill="#2563eb" radius={[6, 6, 0, 0]} name="Allocation %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};


