import React from 'react';
import { Entry, Category } from '../types';
import DayCard from './DayCard';

interface CalendarGridProps {
  entries: Entry[];
  categories: Category[];
  onAddEntry: (day: number) => void;
  onDeleteEntry: (id: string) => void;
  daysInMonth: number;
}

const CalendarGrid: React.FC<CalendarGridProps> = ({ entries, categories, onAddEntry, onDeleteEntry, daysInMonth }) => {
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
      {days.map(day => {
        const entriesForDay = entries.filter(entry => entry.day === day);
        return (
          <DayCard
            key={day}
            day={day}
            entries={entriesForDay}
            categories={categories}
            onAddEntry={() => onAddEntry(day)}
            onDeleteEntry={onDeleteEntry}
          />
        );
      })}
    </div>
  );
};

export default CalendarGrid;
