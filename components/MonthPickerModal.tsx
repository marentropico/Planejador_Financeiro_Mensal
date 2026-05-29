import React from 'react';
import Modal from './Modal';

interface MonthPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectMonth: (monthIndex: number) => void;
  currentYear: number;
}

const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

const MonthPickerModal: React.FC<MonthPickerModalProps> = ({ isOpen, onClose, onSelectMonth, currentYear }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">
          Selecione um Mês - {currentYear}
        </h2>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {MONTHS.map((month, index) => (
            <button
              key={month}
              onClick={() => onSelectMonth(index)}
              className="p-3 rounded-lg text-sm font-semibold transition-all bg-slate-100 dark:bg-slate-700 hover:bg-sky-500 hover:text-white dark:hover:bg-sky-600"
            >
              {month}
            </button>
          ))}
        </div>
        <button
          onClick={onClose}
          className="mt-8 py-2 px-4 w-full rounded-lg bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 font-semibold transition-colors"
        >
          Cancelar
        </button>
      </div>
    </Modal>
  );
};

export default MonthPickerModal;
