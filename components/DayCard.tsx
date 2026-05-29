

import React from 'react';
import { Entry, Category, EntryType } from '../types';
import { PlusIcon } from './icons/PlusIcon';
import { TrashIcon } from './icons/TrashIcon';
import { Icon } from './Icon';

interface DayCardProps {
  day: number;
  entries: Entry[];
  categories: Category[];
  onAddEntry: () => void;
  onDeleteEntry: (id: string) => void;
  isModalVersion?: boolean;
}

const CategoryBadge: React.FC<{ category: Category | undefined }> = ({ category }) => {
    if (!category) return null;

    // A map to ensure Tailwind's JIT compiler includes these classes
    const colorMap: { [key: string]: string } = {
        slate: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200',
        gray: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200',
        zinc: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200',
        neutral: 'bg-neutral-100 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200',
        stone: 'bg-stone-100 text-stone-700 dark:bg-stone-700 dark:text-stone-200',
        red: 'bg-red-100 text-red-700 dark:bg-red-700 dark:text-red-200',
        orange: 'bg-orange-100 text-orange-700 dark:bg-orange-700 dark:text-orange-200',
        amber: 'bg-amber-100 text-amber-700 dark:bg-amber-700 dark:text-amber-200',
        yellow: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-700 dark:text-yellow-200',
        lime: 'bg-lime-100 text-lime-700 dark:bg-lime-700 dark:text-lime-200',
        green: 'bg-green-100 text-green-700 dark:bg-green-700 dark:text-green-200',
        emerald: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-700 dark:text-emerald-200',
        teal: 'bg-teal-100 text-teal-700 dark:bg-teal-700 dark:text-teal-200',
        cyan: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-700 dark:text-cyan-200',
        sky: 'bg-sky-100 text-sky-700 dark:bg-sky-700 dark:text-sky-200',
        blue: 'bg-blue-100 text-blue-700 dark:bg-blue-700 dark:text-blue-200',
        indigo: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-700 dark:text-indigo-200',
        violet: 'bg-violet-100 text-violet-700 dark:bg-violet-700 dark:text-violet-200',
        purple: 'bg-purple-100 text-purple-700 dark:bg-purple-700 dark:text-purple-200',
        fuchsia: 'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-700 dark:text-fuchsia-200',
        pink: 'bg-pink-100 text-pink-700 dark:bg-pink-700 dark:text-pink-200',
        rose: 'bg-rose-100 text-rose-700 dark:bg-rose-700 dark:text-rose-200',
    };
    
    const className = colorMap[category.color] || 'bg-gray-100 text-gray-800';

    return (
        <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-full ${className}`}>
            <Icon name={category.icon} className="w-3.5 h-3.5" />
            {category.name}
        </span>
    );
};

const DayCard: React.FC<DayCardProps> = ({ day, entries, categories, onAddEntry, onDeleteEntry, isModalVersion = false }) => {
  // FIX: Explicitly type categoriesMap to ensure correct type inference for `category`.
  const categoriesMap: Map<string, Category> = new Map(categories.map(c => [c.id, c]));
  const containerClasses = isModalVersion 
    ? "" 
    : "bg-white dark:bg-slate-800 rounded-lg shadow-md transition-shadow hover:shadow-xl";

  return (
    <div className={`${containerClasses} p-4 flex flex-col min-h-[180px]`}>
      <div className="flex justify-between items-center mb-3">
        <span className="font-bold text-lg text-slate-700 dark:text-slate-200">Dia {day}</span>
        <button
          onClick={onAddEntry}
          className="bg-sky-100 dark:bg-sky-900/50 text-sky-600 dark:text-sky-300 hover:bg-sky-200 dark:hover:bg-sky-800/80 rounded-full p-2 transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 dark:focus:ring-offset-slate-800"
          aria-label={`Adicionar lançamento para o dia ${day}`}
        >
          <PlusIcon className="h-5 w-5" />
        </button>
      </div>
      <div className="space-y-2 flex-grow">
        {entries.length === 0 ? (
          <div className="flex items-center justify-center h-full">
             <p className="text-sm text-slate-400 dark:text-slate-500">Nenhum lançamento.</p>
          </div>
        ) : (
          entries.map(entry => {
            const category = categoriesMap.get(entry.categoryId);
            return (
              <div key={entry.id} className="group flex justify-between items-center bg-slate-50 dark:bg-slate-700/50 p-2 rounded-md">
                <div>
                  <CategoryBadge category={category} />
                </div>
                <div className="flex items-center gap-2">
                    <span className={`font-semibold ${entry.type === EntryType.ENTRADA ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                    R$ {Math.abs(entry.amount).toFixed(2)}
                    </span>
                    <button 
                        onClick={() => onDeleteEntry(entry.id)} 
                        className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-500 transition-all focus:opacity-100"
                        aria-label={`Deletar lançamento de ${category?.name}`}>
                        <TrashIcon className="h-4 w-4" />
                    </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default DayCard;
