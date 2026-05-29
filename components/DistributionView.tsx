import React from 'react';
import FinancialGauge from './FinancialGauge';
import DistributionPieChart from './DistributionPieChart';

interface DistributionViewProps {
  data: {
    incomeData: { name: string; value: number; color: string }[];
    expenseData: { name: string; value: number; color: string }[];
  };
  totalIncome: number;
  totalExpenses: number;
}

const DistributionView: React.FC<DistributionViewProps> = ({ data, totalIncome, totalExpenses }) => {
  return (
    <div className="flex flex-col lg:flex-row items-center justify-center gap-8 py-4">
      <div className="w-full lg:w-1/3 flex-shrink-0">
        <FinancialGauge totalIncome={totalIncome} totalExpenses={totalExpenses} />
      </div>
      <div className="w-full lg:w-2/3 h-80 lg:h-96">
        <DistributionPieChart data={data} />
      </div>
    </div>
  );
};

export default DistributionView;
