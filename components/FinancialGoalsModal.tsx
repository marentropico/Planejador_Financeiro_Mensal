import React, { useState, useMemo } from 'react';
import Modal from './Modal';
import { FinancialGoal, GoalAnalysisResult } from '../types';
import { PlusIcon } from './icons/PlusIcon';
import { TrashIcon } from './icons/TrashIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { Spinner } from './Spinner';
import FinancialChart from './FinancialChart';

interface FinancialGoalsModalProps {
  isOpen: boolean;
  onClose: () => void;
  goals: FinancialGoal[];
  onAddGoal: (goal: Omit<FinancialGoal, 'id' | 'status'>) => void;
  onDeleteGoal: (goalId: string) => void;
  onAnalyzeGoal: (goal: FinancialGoal, strategy: 'outright' | 'saveup' | 'installments') => void;
  analysisResults: Map<string, GoalAnalysisResult>;
  analysisLoading: boolean;
}

const GoalCard: React.FC<{
  goal: FinancialGoal;
  onDelete: () => void;
  onAnalyze: (strategy: 'outright' | 'saveup' | 'installments') => void;
  analysisResult?: GoalAnalysisResult;
  isLoading: boolean;
}> = ({ goal, onDelete, onAnalyze, analysisResult, isLoading }) => {
    
    return (
        <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4 space-y-4">
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="font-bold text-lg text-slate-900 dark:text-white">{goal.name}</h3>
                    <p className="text-xl font-bold text-sky-600 dark:text-sky-400">R$ {goal.amount.toLocaleString('pt-BR')}</p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="flex items-center" title={`Prioridade ${goal.priority}`}>
                        {Array.from({length: 5}).map((_, i) => (
                           <SparklesIcon key={i} className={`w-5 h-5 ${i < goal.priority ? 'text-amber-400' : 'text-slate-300 dark:text-slate-500'}`} />
                        ))}
                    </div>
                    <button onClick={onDelete} className="p-2 text-slate-400 hover:text-rose-500 rounded-full hover:bg-rose-100 dark:hover:bg-rose-900/50">
                        <TrashIcon className="w-5 h-5"/>
                    </button>
                </div>
            </div>

            {isLoading && !analysisResult ? (
                 <div className="flex justify-center items-center gap-2 p-4 bg-slate-100 dark:bg-slate-700 rounded-md">
                    <Spinner />
                    <span className="text-sm text-slate-600 dark:text-slate-300">Analisando cenário...</span>
                 </div>
            ) : analysisResult ? (
                 <div className={`p-4 rounded-lg space-y-3 ${analysisResult.canAfford ? 'bg-emerald-50 dark:bg-emerald-900/50' : 'bg-rose-50 dark:bg-rose-900/50'}`}>
                    <p className={`font-semibold ${analysisResult.canAfford ? 'text-emerald-800 dark:text-emerald-200' : 'text-rose-800 dark:text-rose-200'}`}>
                        {analysisResult.message}
                    </p>
                    {analysisResult.strategy === 'saveup' && analysisResult.canAfford && (
                         <>
                            <div className="grid grid-cols-2 gap-2 text-center text-sm">
                                <div className="p-2 bg-slate-200 dark:bg-slate-700 rounded">
                                    <p className="font-semibold">Você guardará</p>
                                    <p>R$ {analysisResult.totalInvested?.toLocaleString('pt-BR')}</p>
                                </div>
                                <div className="p-2 bg-slate-200 dark:bg-slate-700 rounded">
                                    <p className="font-semibold">Juros renderão</p>
                                    <p>R$ {analysisResult.totalInterest?.toLocaleString('pt-BR')}</p>
                                </div>
                            </div>
                            {analysisResult.chartData && <div className="w-full h-48"><FinancialChart data={analysisResult.chartData} xAxisDataKey="x" goal={goal.amount} /></div>}
                         </>
                    )}
                 </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <button onClick={() => onAnalyze('outright')} className="py-2 px-3 text-sm font-semibold rounded-md bg-white dark:bg-slate-600 hover:bg-slate-200 dark:hover:bg-slate-500 shadow-sm transition-colors">À Vista</button>
                    <button onClick={() => onAnalyze('saveup')} className="py-2 px-3 text-sm font-semibold rounded-md bg-white dark:bg-slate-600 hover:bg-slate-200 dark:hover:bg-slate-500 shadow-sm transition-colors">Juntar Dinheiro</button>
                    <button onClick={() => onAnalyze('installments')} disabled={goal.targetInstallments < 2} className="py-2 px-3 text-sm font-semibold rounded-md bg-white dark:bg-slate-600 hover:bg-slate-200 dark:hover:bg-slate-500 shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                        Parcelar ({goal.targetInstallments}x)
                    </button>
                </div>
            )}
        </div>
    )
}

const AddGoalForm: React.FC<{ onAdd: (goal: Omit<FinancialGoal, 'id' | 'status'>) => void; onCancel: () => void; }> = ({ onAdd, onCancel }) => {
    const [name, setName] = useState('');
    const [amount, setAmount] = useState('');
    const [targetInstallments, setTargetInstallments] = useState('12');
    const [priority, setPriority] = useState(3);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const amountNum = parseFloat(amount);
        const installmentsNum = parseInt(targetInstallments, 10);
        if (name.trim() && !isNaN(amountNum) && amountNum > 0) {
            onAdd({
                name: name.trim(),
                amount: amountNum,
                targetInstallments: installmentsNum || 1,
                priority
            });
        }
    };
    
    return (
        <form onSubmit={handleSubmit} className="p-4 bg-slate-100 dark:bg-slate-900 rounded-lg space-y-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Nova Meta Financeira</h3>
            <div>
                <label htmlFor="goal-name" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Nome da Meta</label>
                <input type="text" id="goal-name" value={name} onChange={e => setName(e.target.value)} required placeholder="Ex: Viagem para o Japão" className="mt-1 block w-full p-2 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 rounded-md" />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label htmlFor="goal-amount" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Valor (R$)</label>
                    <input type="number" id="goal-amount" value={amount} onChange={e => setAmount(e.target.value)} required min="1" placeholder="20000.00" className="mt-1 block w-full p-2 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 rounded-md" />
                </div>
                 <div>
                    <label htmlFor="goal-installments" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Nº de Parcelas</label>
                    <input type="number" id="goal-installments" value={targetInstallments} onChange={e => setTargetInstallments(e.target.value)} min="1" placeholder="12" className="mt-1 block w-full p-2 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 rounded-md" />
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Prioridade</label>
                <div className="flex items-center gap-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <button key={i} type="button" onClick={() => setPriority(i + 1)}>
                            <SparklesIcon className={`w-7 h-7 transition-colors ${i < priority ? 'text-amber-400' : 'text-slate-300 dark:text-slate-600 hover:text-amber-300'}`} />
                        </button>
                    ))}
                </div>
            </div>
             <div className="flex justify-end gap-4 pt-2">
                <button type="button" onClick={onCancel} className="py-2 px-4 rounded-lg bg-slate-200 dark:bg-slate-600 font-semibold">Cancelar</button>
                <button type="submit" className="py-2 px-4 rounded-lg bg-sky-600 text-white font-semibold shadow">Adicionar</button>
            </div>
        </form>
    );
};

const FinancialGoalsModal: React.FC<FinancialGoalsModalProps> = ({ isOpen, onClose, goals, onAddGoal, onDeleteGoal, onAnalyzeGoal, analysisResults, analysisLoading }) => {
  const [isAdding, setIsAdding] = useState(false);

  const sortedGoals = useMemo(() => {
    return [...goals].sort((a, b) => b.priority - a.priority || a.amount - b.amount);
  }, [goals]);

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Minhas Metas Financeiras</h2>
                <button onClick={() => setIsAdding(!isAdding)} className={`py-2 px-4 rounded-lg font-semibold flex items-center gap-2 transition-colors ${isAdding ? 'bg-slate-200 dark:bg-slate-600' : 'bg-sky-600 text-white'}`}>
                    <PlusIcon className="w-5 h-5"/>
                    <span>Nova Meta</span>
                </button>
            </div>
            
            {isAdding && (
                <AddGoalForm 
                    onAdd={(goal) => {
                        onAddGoal(goal);
                        setIsAdding(false);
                    }}
                    onCancel={() => setIsAdding(false)}
                />
            )}
            
            {sortedGoals.length > 0 ? (
                <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                    {sortedGoals.map(goal => (
                        <GoalCard
                            key={goal.id}
                            goal={goal}
                            onDelete={() => onDeleteGoal(goal.id)}
                            onAnalyze={(strategy) => onAnalyzeGoal(goal, strategy)}
                            analysisResult={analysisResults.get(goal.id)}
                            isLoading={analysisLoading}
                        />
                    ))}
                </div>
            ) : (
                !isAdding && <p className="text-center text-slate-500 dark:text-slate-400 py-8">Você ainda não tem nenhuma meta. Adicione uma para começar a planejar!</p>
            )}

             <div className="flex justify-end pt-4">
                <button type="button" onClick={onClose} className="py-2 px-4 rounded-lg bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 font-semibold">Fechar</button>
            </div>
        </div>
    </Modal>
  );
};

export default FinancialGoalsModal;