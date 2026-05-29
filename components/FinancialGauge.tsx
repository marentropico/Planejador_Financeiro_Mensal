import React from 'react';

interface FinancialGaugeProps {
  totalIncome: number;
  totalExpenses: number;
}

const FinancialGauge: React.FC<FinancialGaugeProps> = ({ totalIncome, totalExpenses }) => {
  const totalFlow = totalIncome + totalExpenses;
  const score = totalFlow > 0 ? totalIncome / totalFlow : 0; // 0 (all expenses) to 1 (all income)
  const angle = (score * 180) - 90; // -90 (left) to 90 (right)

  let status: 'endividado' | 'equilibrado' | 'próspero';
  let statusColor: string;
  let message: string;

  if (totalIncome === 0 && totalExpenses > 0) {
    status = 'endividado';
    statusColor = 'text-rose-500';
    message = 'Você teve apenas saídas neste período. Hora de reavaliar!';
  } else if (score < 0.45) {
    status = 'endividado';
    statusColor = 'text-rose-500';
    message = 'Suas despesas estão superando suas receitas. Atenção!';
  } else if (score <= 0.55) {
    status = 'equilibrado';
    statusColor = 'text-amber-500';
    message = 'Suas contas estão equilibradas. Mantenha o controle!';
  } else {
    status = 'próspero';
    statusColor = 'text-emerald-500';
    message = 'Excelente! Suas receitas superam suas despesas.';
  }

  return (
    <div className="flex flex-col items-center justify-center p-4 h-full">
      <div className="relative w-48 h-24 overflow-hidden">
        {/* Gauge background arc */}
        <div className="absolute top-0 left-0 w-full h-full">
          <svg viewBox="0 0 100 50" className="w-full h-full">
            <defs>
              <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ef4444" /> {/* red-500 */}
                <stop offset="50%" stopColor="#f59e0b" /> {/* amber-500 */}
                <stop offset="100%" stopColor="#10b981" /> {/* emerald-500 */}
              </linearGradient>
            </defs>
            <path
              d="M 5 50 A 45 45 0 0 1 95 50"
              stroke="url(#gaugeGradient)"
              strokeWidth="10"
              fill="none"
              strokeLinecap="round"
            />
          </svg>
        </div>
        {/* Gauge needle */}
        <div 
          className="absolute bottom-0 left-1/2 w-1 h-20 origin-bottom transition-transform duration-700 ease-out"
          style={{ transform: `translateX(-50%) rotate(${angle}deg)` }}
        >
          <div className="w-full h-full bg-slate-800 dark:bg-slate-200 rounded-t-full"></div>
        </div>
        {/* Needle pivot */}
        <div className="absolute bottom-0 left-1/2 w-4 h-4 bg-slate-800 dark:bg-slate-200 rounded-full transform -translate-x-1/2 translate-y-1/2"></div>
      </div>
      <div className="text-center mt-4">
        <p className={`text-2xl font-bold capitalize ${statusColor}`}>{status}</p>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{message}</p>
      </div>
    </div>
  );
};

export default FinancialGauge;
