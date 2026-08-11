import { SavedPlanState, RetirementProfile, GoalItem, PortfolioItem } from '../types/planner';

/**
 * Serializes current application state and triggers a browser download of a .json file
 */
export const savePlanStateJSON = (
  profile: RetirementProfile,
  goals: GoalItem[],
  portfolioItems: PortfolioItem[],
  monthlyBudget: number,
  riskProfile: string
) => {
  const planData: SavedPlanState = {
    version: '1.0',
    savedAt: new Date().toISOString(),
    profile,
    goals,
    portfolioItems,
    monthlyBudget,
    riskProfile
  };

  const jsonString = JSON.stringify(planData, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const dateStr = new Date().toISOString().split('T')[0];
  const link = document.createElement('a');
  link.href = url;
  link.download = `Apex_Wealth_Plan_${dateStr}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Reads a JSON file uploaded by the user and parses it into a SavedPlanState object
 */
export const loadPlanStateJSON = (file: File): Promise<SavedPlanState> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const data = JSON.parse(text);

        // Basic structural validation
        if (!data || typeof data !== 'object') {
          throw new Error('Invalid JSON file format.');
        }

        if (!data.profile || !Array.isArray(data.goals) || !Array.isArray(data.portfolioItems)) {
          throw new Error('The selected JSON file does not contain valid Apex Wealth plan data.');
        }

        resolve(data as SavedPlanState);
      } catch (err: any) {
        reject(new Error(err.message || 'Failed to parse JSON file.'));
      }
    };

    reader.onerror = () => {
      reject(new Error('Error reading file.'));
    };

    reader.readAsText(file);
  });
};
