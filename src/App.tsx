import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Launchpad } from './components/Launchpad';
import { RetirementTab } from './components/RetirementTab';
import { PortfolioTab } from './components/PortfolioTab';
import { AnalyticsTab } from './components/AnalyticsTab';
import { MasterGridTab } from './components/MasterGridTab';
import { DemoTab } from './components/DemoTab';
import { RetirementProfile, GoalItem, PortfolioItem } from './types/planner';
import { calculateRetirementSummary, generateStepUpSchedule } from './utils/calculations';
import { exportMasterExcel } from './utils/excelExporter';
import { savePlanStateJSON, loadPlanStateJSON } from './utils/jsonStorage';

import { AiBot } from './components/AiBot';

export const App: React.FC = () => {

  const [activeTab, setActiveTab] = useState('launcher');
  const [darkMode, setDarkMode] = useState(true);
  const [notification, setNotification] = useState<string | null>(null);

  // Default Profile Setup
  const [profile, setProfile] = useState<RetirementProfile>({
    currentAge: 28,
    retirementAge: 60,
    lifeExpectancy: 85,
    monthlyExpense: 50000,
    inflationRate: 6.0,
    postRetirementReturn: 8.0,
    investmentCagr: 12.0,
    stepUpPercentage: 10.0,
    emergencyFundMonths: 6
  });

  // Default Specific Life Goals
  const [goals, setGoals] = useState<GoalItem[]>([]);

  // Default Portfolio Holdings Setup (Empty by default)
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
  const [monthlyBudget, setMonthlyBudget] = useState<number>(0);
  const [riskProfile, setRiskProfile] = useState('Moderate');
  const riskFreeRate = 6.5;


  // Reactively calculate summary and schedule
  const summary = calculateRetirementSummary(profile, goals);
  const schedule = generateStepUpSchedule(profile, summary.totalTargetCorpus);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
  }, [darkMode]);

  const handleExportExcel = () => {
    exportMasterExcel(summary, schedule, portfolioItems, monthlyBudget);
  };

  const handleSaveJSON = () => {
    savePlanStateJSON(profile, goals, portfolioItems, monthlyBudget, riskProfile);
    showToast('Plan inputs exported successfully to JSON!');
  };

  const handleLoadJSON = async (file: File) => {
    try {
      const loadedData = await loadPlanStateJSON(file);
      setProfile(loadedData.profile);
      setGoals(loadedData.goals || []);
      setPortfolioItems(loadedData.portfolioItems || []);
      setMonthlyBudget(loadedData.monthlyBudget || 25000);
      setRiskProfile(loadedData.riskProfile || 'Moderate');
      
      showToast('Plan state restored successfully from JSON!');
      setActiveTab('retirement');
    } catch (err: any) {
      alert(`Error loading JSON file: ${err.message}`);
    }
  };

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] font-sans antialiased transition-colors duration-200">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        onExportExcel={handleExportExcel}
        onSaveJSON={handleSaveJSON}
        onLoadJSON={handleLoadJSON}
      />

      {notification && (
        <div className="fixed top-16 right-6 z-50 animate-scale-in bg-emerald-600 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2">
          <span>✓ {notification}</span>
        </div>
      )}

      <main className="max-w-7xl mx-auto pb-16">
        <div key={activeTab} className="animate-fade-in">
          {activeTab === 'launcher' && (
            <Launchpad
              onSelectTool={(toolId) => setActiveTab(toolId)}
              onSaveJSON={handleSaveJSON}
              onLoadJSON={handleLoadJSON}
            />
          )}

          {activeTab === 'demo' && (
            <DemoTab onStartPlanning={() => setActiveTab('retirement')} />
          )}

          {activeTab === 'retirement' && (
            <RetirementTab
              profile={profile}
              setProfile={setProfile}
              goals={goals}
              setGoals={setGoals}
              summary={summary}
            />
          )}

          {activeTab === 'portfolio' && (
            <PortfolioTab
              portfolioItems={portfolioItems}
              setPortfolioItems={setPortfolioItems}
              monthlyBudget={monthlyBudget}
              setMonthlyBudget={setMonthlyBudget}
              riskProfile={riskProfile}
              setRiskProfile={setRiskProfile}
              riskFreeRate={riskFreeRate}
            />
          )}
        </div>
      </main>

      {/* AI Bot disabled for now
      <AiBot
        profile={profile}
        goals={goals}
        portfolioItems={portfolioItems}
        monthlyBudget={monthlyBudget}
      />
      */}
    </div>
  );
};






