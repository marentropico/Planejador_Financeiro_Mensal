import React from 'react';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import { ChevronRightIcon } from './icons/ChevronRightIcon';

interface MonthSelectorProps {
  currentDate: Date;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onSelectMonth: () => void;
}

const MonthSelector: React.FC<MonthSelectorProps> = ({ currentDate, onPrevMonth, onNextMonth, onSelectMonth }) => {
  const monthName = currentDate.toLocaleString('pt-BR', { month: 'long' });
  const year = currentDate.getFullYear();

  return (
    <div className="flex items-center justify-center bg-slate-100 dark:bg-slate-700/50 rounded-full py-2 px-3">
      <button 
        onClick={onPrevMonth} 
        className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
        aria-label="Mês anterior"
      >
        <ChevronLeftIcon />
      </button>
      <button 
        onClick={onSelectMonth}
        className="w-36 sm:w-48 text-center font-bold text-lg text-slate-700 dark:text-slate-200 hover:text-sky-600 dark:hover:text-sky-400 transition-colors capitalize"
      >
        {monthName} {year}
      </button>
      <button 
        onClick={onNextMonth} 
        className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
        aria-label="Próximo mês"
      >
        <ChevronRightIcon />
      </button>
    </div>
  );
};

export default MonthSelector;
