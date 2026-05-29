import React, { useState, useMemo } from 'react';
import { Entry, Category, EntryType } from '../types';
import { Icon } from './Icon';
import { TrashIcon } from './icons/TrashIcon';
import { ChevronUpIcon } from './icons/ChevronUpIcon';
import { ChevronDownIcon } from './icons/ChevronDownIcon';

interface TransactionListViewProps {
  entries: Entry[];
  categories: Category[];
  onDeleteEntry: (id: string) => void;
}

type SortableKey = keyof Entry | 'categoryName';

const SortableHeader: React.FC<{
  label: string;
  sortKey: SortableKey;
  sortConfig: { key: SortableKey; direction: 'asc' | 'desc' } | null;
  onSort: (key: SortableKey) => void;
  className?: string;
}> = ({ label, sortKey, sortConfig, onSort, className }) => {
  const isSorted = sortConfig?.key === sortKey;
  const direction = isSorted ? sortConfig.direction : null;

  return (
    <th className={`p-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider ${className || ''}`}>
      <button onClick={() => onSort(sortKey)} className="flex items-center gap-1 hover:text-slate-700 dark:hover:text-slate-200">
        <span>{label}</span>
        {isSorted ? (
          direction === 'asc' ? <ChevronUpIcon className="h-4 w-4" /> : <ChevronDownIcon className="h-4 w-4" />
        ) : (
          <ChevronDownIcon className="h-4 w-4 opacity-30" />
        )}
      </button>
    </th>
  );
};

const TransactionListView: React.FC<TransactionListViewProps> = ({ entries, categories, onDeleteEntry }) => {
  const [sortConfig, setSortConfig] = useState<{ key: SortableKey, direction: 'asc' | 'desc' }>({ key: 'day', direction: 'desc' });
  
  const categoriesMap = useMemo(() => new Map(categories.map(c => [c.id, c])), [categories]);

  const handleSort = (key: SortableKey) => {
    setSortConfig(prevConfig => {
      if (prevConfig?.key === key && prevConfig.direction === 'asc') {
        return { key, direction: 'desc' };
      }
      return { key, direction: 'asc' };
    });
  };

  const sortedEntries = useMemo(() => {
    let sortableEntries = [...entries];
    if (sortConfig !== null) {
      sortableEntries.sort((a, b) => {
        let aValue: any;
        let bValue: any;

        if (sortConfig.key === 'categoryName') {
          aValue = categoriesMap.get(a.categoryId)?.name || '';
          bValue = categoriesMap.get(b.categoryId)?.name || '';
        } else if (sortConfig.key === 'day') {
          aValue = new Date(a.year, a.month, a.day).getTime();
          bValue = new Date(b.year, b.month, b.day).getTime();
        } else {
          aValue = a[sortConfig.key as keyof Entry];
          bValue = b[sortConfig.key as keyof Entry];
        }

        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return sortableEntries;
  }, [entries, sortConfig, categoriesMap]);

  if (entries.length === 0) {
    return (
      <div className="text-center py-10 bg-white dark:bg-slate-800 rounded-lg shadow-lg">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">Nenhum Lançamento</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">Adicione uma entrada ou saída para vê-la aqui.</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
          <thead className="bg-slate-50 dark:bg-slate-700/50">
            <tr>
              <SortableHeader label="Data" sortKey="day" sortConfig={sortConfig} onSort={handleSort} />
              <SortableHeader label="Categoria" sortKey="categoryName" sortConfig={sortConfig} onSort={handleSort} />
              <th className="p-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Descrição</th>
              <SortableHeader label="Valor" sortKey="amount" sortConfig={sortConfig} onSort={handleSort} />
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
            {sortedEntries.map((entry) => {
              const category = categoriesMap.get(entry.categoryId);
              return (
                <tr key={entry.id} className="group hover:bg-slate-50 dark:hover:bg-slate-700/50">
                  <td className="p-3 whitespace-nowrap text-sm text-slate-600 dark:text-slate-300">
                    {new Date(entry.year, entry.month, entry.day).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    {category && (
                      <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-full bg-${category.color}-100 text-${category.color}-800 dark:bg-${category.color}-900/50 dark:text-${category.color}-300`}>
                        <Icon name={category.icon} className="w-3.5 h-3.5" />
                        {category.name}
                      </span>
                    )}
                  </td>
                  <td className="p-3 text-sm text-slate-500 dark:text-slate-400 max-w-xs truncate">
                    {entry.recurringDescription || '---'}
                  </td>
                  <td className={`p-3 whitespace-nowrap text-sm font-semibold ${entry.type === EntryType.ENTRADA ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                    {entry.type === EntryType.SAIDA ? '-' : ''}R$ {Math.abs(entry.amount).toFixed(2)}
                  </td>
                  <td className="p-3 whitespace-nowrap text-right">
                    <button onClick={() => onDeleteEntry(entry.id)} className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-500 transition-opacity p-1 rounded-full hover:bg-rose-100 dark:hover:bg-rose-900/50" aria-label={`Excluir lançamento de ${category?.name}`}>
                      <TrashIcon className="h-5 w-5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TransactionListView;
