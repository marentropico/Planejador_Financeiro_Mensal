import React from 'react';
import { Entry } from '../types';
import CompactDayCell from './CompactDayCell';

interface CompactCalendarViewProps {
  entries: Entry[];
  onDayClick: (day: number) => void;
  daysInMonth: number;
  firstDayOfMonth: number; // 0 = Sunday
}

const WEEK_DAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

const CompactCalendarView: React.FC<CompactCalendarViewProps> = ({ entries, onDayClick, daysInMonth, firstDayOfMonth }) => {
  const emptyCells = Array.from({ length: firstDayOfMonth }).map((_, i) => (
    <div key={`empty-${i}`} />
  ));
  
  const dayCells = Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
      const entriesForDay = entries.filter(entry => entry.day === day);
      return (
        <CompactDayCell
          key={day}
          day={day}
          entries={entriesForDay}
          onClick={() => onDayClick(day)}
        />
      );
  });

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-4 sm:p-6">
      <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center mb-4">
        {WEEK_DAYS.map((day, index) => (
          <div key={index} className="font-bold text-sm text-slate-500 dark:text-slate-400">
            {day}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {emptyCells}
        {dayCells}
      </div>
    </div>
  );
};

export default CompactCalendarView;
