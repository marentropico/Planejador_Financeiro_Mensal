
import React, { useState } from 'react';
import Modal from './Modal';
import FinancialChart from './FinancialChart';
import { ChartData } from '../types';
import { Spinner } from './Spinner';

interface SimulationResult {
  message: string;
  chartData: ChartData[];
  totalInvested: number;
  totalInterest: number;
  goal?: number;
}

const FixedIncomeSimulatorModal: React.FC<{ isOpen: boolean; onClose: () => void; }> = ({ isOpen, onClose }) => {
  const [mode, setMode] = useState<'goal' | 'time'>('goal');
  const [initialAmount, setInitialAmount] = useState('0');
  const [monthlyContribution, setMonthlyContribution] = useState('500');
  const [annualRate, setAnnualRate] = useState('11.25');
  const [goalAmount, setGoalAmount] = useState('50000');
  const [timePeriod, setTimePeriod] = useState('5');

  const [result, setResult] = useState<SimulationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const handleClose = () => {
      setResult(null); // Reset results on close
      onClose();
  }

  const handleSimulate = () => {
    setIsLoading(true);
    setResult(null);

    const initial = parseFloat(initialAmount) || 0;
    const monthly = parseFloat(monthlyContribution) || 0;
    const rate = parseFloat(annualRate) || 0;
    const goal = parseFloat(goalAmount) || 0;
    const years = parseInt(timePeriod, 10) || 0;

    const monthlyRate = Math.pow(1 + rate / 100, 1 / 12) - 1;

    // Use a short timeout to allow the loading spinner to render
    setTimeout(() => {
        if (mode === 'goal') {
            let balance = initial;
            let months = 0;
            const chartData: ChartData[] = [{ x: 'Início', Saldo: parseFloat(balance.toFixed(2)) }];
            
            while (balance < goal && months < 600) { // Safety break at 50 years
                months++;
                balance += monthly;
                balance *= (1 + monthlyRate);
                chartData.push({ x: `Mês ${months}`, Saldo: parseFloat(balance.toFixed(2)) });
            }

            const totalYears = Math.floor(months / 12);
            const remainingMonths = months % 12;
            const message = months >= 600
                ? `Não foi possível atingir a meta em 50 anos.`
                : `Você atingirá sua meta de R$ ${goal.toLocaleString('pt-BR')} em ${totalYears} anos e ${remainingMonths} meses.`;

            setResult({
                message,
                chartData,
                totalInvested: initial + (monthly * months),
                totalInterest: balance - (initial + (monthly * months)),
                goal: goal
            });
        } else { // mode === 'time'
            let balance = initial;
            const totalMonths = years * 12;
            const chartData: ChartData[] = [{ x: 'Início', Saldo: parseFloat(balance.toFixed(2)) }];

            for (let i = 1; i <= totalMonths; i++) {
                balance += monthly;
                balance *= (1 + monthlyRate);
                chartData.push({ x: `Mês ${i}`, Saldo: parseFloat(balance.toFixed(2)) });
            }
            
            const message = `Em ${years} anos, você terá aproximadamente R$ ${balance.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}.`;

            setResult({
                message,
                chartData,
                totalInvested: initial + (monthly * totalMonths),
                totalInterest: balance - (initial + (monthly * totalMonths)),
            });
        }
        setIsLoading(false);
    }, 50);
  };
  
  const inputClass = "mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm";
  const labelClass = "block text-sm font-medium text-slate-700 dark:text-slate-300";

  return (
    <Modal isOpen={isOpen} onClose={handleClose}>
        <div className="space-y-6">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Simulador de Renda Fixa</h2>

            <div className="flex gap-2 p-1 bg-slate-200 dark:bg-slate-700 rounded-full">
                <button onClick={() => { setMode('goal'); setResult(null); }} className={`w-full p-2 rounded-full text-sm font-semibold transition-all ${mode === 'goal' ? 'bg-white dark:bg-slate-800 shadow' : 'hover:bg-slate-300/50 dark:hover:bg-slate-600/50'}`}>
                    Calcular Tempo p/ Meta
                </button>
                <button onClick={() => { setMode('time'); setResult(null); }} className={`w-full p-2 rounded-full text-sm font-semibold transition-all ${mode === 'time' ? 'bg-white dark:bg-slate-800 shadow' : 'hover:bg-slate-300/50 dark:hover:bg-slate-600/50'}`}>
                    Calcular Valor Futuro
                </button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="initialAmount" className={labelClass}>Aporte Inicial (R$)</label>
                    <input type="number" id="initialAmount" value={initialAmount} onChange={e => setInitialAmount(e.target.value)} className={inputClass} placeholder="0.00" />
                </div>
                 <div>
                    <label htmlFor="monthlyContribution" className={labelClass}>Aporte Mensal (R$)</label>
                    <input type="number" id="monthlyContribution" value={monthlyContribution} onChange={e => setMonthlyContribution(e.target.value)} className={inputClass} placeholder="500.00" />
                </div>
                <div>
                    <label htmlFor="annualRate" className={labelClass}>Taxa de Juros Anual (%)</label>
                    <input type="number" id="annualRate" value={annualRate} onChange={e => setAnnualRate(e.target.value)} className={inputClass} step="0.01" placeholder="11.25" />
                </div>
                
                {mode === 'goal' ? (
                    <div>
                        <label htmlFor="goalAmount" className={labelClass}>Meta Financeira (R$)</label>
                        <input type="number" id="goalAmount" value={goalAmount} onChange={e => setGoalAmount(e.target.value)} className={inputClass} placeholder="50000.00" />
                    </div>
                ) : (
                    <div>
                        <label htmlFor="timePeriod" className={labelClass}>Período (anos)</label>
                        <input type="number" id="timePeriod" value={timePeriod} onChange={e => setTimePeriod(e.target.value)} className={inputClass} placeholder="5" />
                    </div>
                )}
            </div>

            <div className="flex justify-end gap-4 pt-2">
                <button type="button" onClick={handleClose} className="py-2 px-4 rounded-lg bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 font-semibold transition-colors">Fechar</button>
                <button type="button" onClick={handleSimulate} disabled={isLoading} className="py-2 px-4 rounded-lg bg-teal-600 text-white hover:bg-teal-700 font-semibold transition-colors shadow flex items-center gap-2">
                    {isLoading && <Spinner size="sm" />}
                    Simular
                </button>
            </div>

            {result && (
                <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700 space-y-4">
                    <h3 className="text-lg font-bold text-center text-slate-900 dark:text-white">Resultado da Simulação</h3>
                    <p className="text-center text-teal-700 dark:text-teal-300 font-semibold bg-teal-50 dark:bg-teal-900/50 p-3 rounded-lg">{result.message}</p>
                    
                    <div className="grid grid-cols-2 gap-4 text-center">
                        <div className="p-3 bg-slate-100 dark:bg-slate-700 rounded-lg">
                            <p className="text-sm text-slate-500 dark:text-slate-400">Total Investido</p>
                            <p className="font-bold text-lg text-slate-800 dark:text-slate-200">R$ {result.totalInvested.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                        </div>
                        <div className="p-3 bg-slate-100 dark:bg-slate-700 rounded-lg">
                            <p className="text-sm text-slate-500 dark:text-slate-400">Juros Recebidos</p>
                            <p className="font-bold text-lg text-emerald-600 dark:text-emerald-400">R$ {result.totalInterest.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                        </div>
                    </div>

                    <div className="w-full h-64 sm:h-80 pt-4">
                        <FinancialChart 
                            data={result.chartData} 
                            xAxisDataKey="x" 
                            goal={result.goal}
                            xAxisTickFormatter={(tick) => {
                                if (typeof tick !== 'string') return tick;
                                if (result.chartData.length > 36) {
                                    const monthNum = parseInt(tick.replace('Mês ', ''));
                                    if (monthNum % 12 === 0 && monthNum > 0) return `Ano ${monthNum / 12}`;
                                    if (tick === 'Início') return 'Início';
                                    return '';
                                }
                                return tick;
                            }}
                        />
                    </div>
                </div>
            )}
        </div>
    </Modal>
  );
};

export default FixedIncomeSimulatorModal;