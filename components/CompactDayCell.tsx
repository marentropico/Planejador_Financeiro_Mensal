
import React, { useMemo } from 'react';
import { Entry, EntryType } from '../types';

interface CompactDayCellProps {
  day: number;
  entries: Entry[];
  onClick: () => void;
}

const CompactDayCell: React.FC<CompactDayCellProps> = ({ day, entries, onClick }) => {
  const hasEntrada = useMemo(() => entries.some(e => e.type === EntryType.ENTRADA), [entries]);
  const hasSaida = useMemo(() => entries.some(e => e.type === EntryType.SAIDA), [entries]);

  return (
    <button
      onClick={onClick}
      className="relative flex flex-col items-center justify-center h-14 sm:h-16 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-sky-100 dark:hover:bg-sky-900/50 transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500"
      aria-label={`Ver detalhes do dia ${day}`}
    >
      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{day}</span>
      <div className="absolute bottom-2 flex gap-1">
        {hasEntrada && <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>}
        {hasSaida && <div className="w-1.5 h-1.5 bg-rose-500 rounded-full"></div>}
      </div>
    </button>
  );
};

export default CompactDayCell;
