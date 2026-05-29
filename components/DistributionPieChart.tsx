import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface PieData {
  name: string;
  value: number;
  color: string;
}

interface DistributionPieChartProps {
  data: {
    incomeData: PieData[];
    expenseData: PieData[];
  };
}

const TAILWIND_COLOR_HEX: { [key: string]: string } = {
    slate: '#64748b', gray: '#6b7280', zinc: '#71717a', neutral: '#737373', stone: '#78716c',
    red: '#ef4444', orange: '#f97316', amber: '#f59e0b', yellow: '#eab308', lime: '#84cc16',
    green: '#22c55e', emerald: '#10b981', teal: '#14b8a6', cyan: '#06b6d4', sky: '#0ea5e9',
    blue: '#3b82f6', indigo: '#6366f1', violet: '#8b5cf6', purple: '#a855f7', fuchsia: '#d946ef',
    pink: '#ec4899', rose: '#f43f5e'
};

const CustomTooltip: React.FC<any> = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm p-3 border border-slate-300 dark:border-slate-600 rounded-lg shadow-lg">
        <p className="font-bold text-slate-900 dark:text-white">{data.name}</p>
        <p className="text-sm font-semibold" style={{ color: TAILWIND_COLOR_HEX[data.color] || '#64748b' }}>
          Valor: {data.value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
        </p>
      </div>
    );
  }
  return null;
};

const DistributionPieChart: React.FC<DistributionPieChartProps> = ({ data }) => {
  const { incomeData, expenseData } = data;

  const hasData = incomeData.length > 0 || expenseData.length > 0;

  if (!hasData) {
    return (
        <div className="flex items-center justify-center h-full">
            <p className="text-slate-500">Nenhum dado de entrada ou saída para exibir.</p>
        </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Tooltip content={<CustomTooltip />} />
        
        {/* Expenses Ring (Outer) */}
        <Pie
          data={expenseData}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          innerRadius="65%"
          outerRadius="90%"
          fill="#8884d8"
          paddingAngle={2}
        >
          {expenseData.map((entry, index) => (
            <Cell key={`cell-expense-${index}`} fill={TAILWIND_COLOR_HEX[entry.color] || '#ef4444'} />
          ))}
        </Pie>

        {/* Income Ring (Inner) */}
        <Pie
          data={incomeData}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          innerRadius="40%"
          outerRadius="60%"
          fill="#82ca9d"
          paddingAngle={2}
        >
          {incomeData.map((entry, index) => (
            <Cell key={`cell-income-${index}`} fill={TAILWIND_COLOR_HEX[entry.color] || '#10b981'} />
          ))}
        </Pie>

        <Legend
            verticalAlign="middle"
            align="right"
            layout="vertical"
            iconType="circle"
            wrapperStyle={{
                width: '30%',
                maxHeight: '80%',
                overflowY: 'auto',
                fontSize: '12px',
                lineHeight: '20px'
            }}
            formatter={(value, entry: any) => <span className="text-slate-600 dark:text-slate-300">{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
};

export default DistributionPieChart;
