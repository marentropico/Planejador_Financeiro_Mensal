

import React, { createContext, useState, useMemo, useCallback, useContext, ReactNode, useEffect } from 'react';
import { Entry, EntryType, Category, ChartData, Investment, PortfolioAsset, FinancialGoal, GoalAnalysisResult } from '../types';
import { AVAILABLE_ICONS, TAILWIND_COLOR_PALETTE } from '../constants';
import { DataProvider, useData } from './DataContext';
import { processFinancialPrompt, AiCommand } from '../services/aiService';
import { getHistoricalDataCC } from '../services/cryptoService';
import { useAuth } from './AuthContext';

// --- Helper Functions ---
function normalizeString(str: string): string {
    return str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function parseRelativeDate(dateStr: string): Date {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const lowerCaseStr = dateStr.toLowerCase().trim();
  if (lowerCaseStr === 'hoje') return today;
  if (lowerCaseStr === 'ontem') {
    const y = new Date(today);
    y.setDate(today.getDate() - 1);
    return y;
  }
  if (lowerCaseStr === 'amanhã') {
    const t = new Date(today);
    t.setDate(today.getDate() + 1);
    return t;
  }
  if (lowerCaseStr.includes('próximo mês') || lowerCaseStr.includes('mês que vem')) {
    return new Date(today.getFullYear(), today.getMonth() + 1, 1);
  }
  const parts = dateStr.split('-');
  if (parts.length === 3) {
      const [year, month, day] = parts.map(p => parseInt(p, 10));
      if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
          return new Date(year, month - 1, day);
      }
  }
  return today;
}

const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

type ViewMode = 'card' | 'calendar' | 'list';
type ChartDisplayMode = 'balance' | 'investment' | 'distribution';

interface UIContextType {
    // From AuthContext
    user: ReturnType<typeof useAuth>['user'];
    localProfile: ReturnType<typeof useAuth>['localProfile'];
    handleLogout: ReturnType<typeof useAuth>['handleLogout'];

    // From DataContext (raw data)
    categories: Category[];
    entries: Entry[];
    investments: Investment[];
    portfolioAssets: PortfolioAsset[];
    financialGoals: FinancialGoal[];
    portfolioCurrentValue: number;

    // UI State
    viewMode: ViewMode;
    chartViewMode: 'monthly' | 'annual';
    isChartVisible: boolean;
    chartDisplayMode: ChartDisplayMode;
    currentDate: Date;
    entryModalState: { isOpen: boolean, day: number | null };
    categoryModalState: boolean;
    dayDetailModalState: { isOpen: boolean, day: number | null };
    monthPickerModalOpen: boolean;
    bulkDeleteModalOpen: boolean;
    purchaseModalState: { isOpen: boolean; initialDate: Date | null };
    investmentModalOpen: boolean;
    addPortfolioAssetModalOpen: boolean;
    aiPromptModalOpen: boolean;
    recurringIncomeModalOpen: boolean;
    recurringExpenseModalOpen: boolean;
    fixedIncomeSimulatorModalOpen: boolean;
    financialGoalsModalOpen: boolean;
    goalAnalysisResults: Map<string, GoalAnalysisResult>;
    isGoalAnalysisLoading: boolean;
    
    // Form State
    newEntryType: EntryType;
    newEntryCategory: string;
    newEntryAmount: string;
    newCategoryType: EntryType;
    newCategoryName: string;
    newCategoryIcon: string;
    recurringIncomeAmount: string;
    recurringIncomeCategory: string;
    recurringIncomeFrequency: 'monthly' | 'weekly';
    recurringIncomeDay: string;
    recurringIncomeWeekday: number;
    recurringIncomeStartMonth: number;
    recurringIncomeStartYear: number;
    recurringIncomeDuration: string;
    recurringExpenseTotalAmount: string;
    recurringExpenseInstallments: string;
    recurringExpenseCategory: string;
    recurringExpenseDay: string;
    recurringExpenseStartMonth: number;
    recurringExpenseStartYear: number;
    
    // Calculated/Derived Data
    availableCategories: Category[];
    incomeCategories: Category[];
    expenseCategories: Category[];
    recurringExpenseInstallmentValue: string;
    selectedDayData: { day: number; entries: Entry[]; } | null;
    annualChartTitle: string;
    daysInMonth: number;
    firstDayOfMonth: number;
    chartData: ChartData[];
    annualChartData: ChartData[];
    totalEntradas: number;
    totalSaidas: number;
    saldoFinal: number;
    totalInvestido: number;
    lucroPrejuizo: number;
    variacaoPortfolio: number;
    isInvestmentChartLoading: boolean;
    investmentChartData: any[];
    investmentChartAssets: { id: string; name: string; symbol: string; }[];
    pieChartData: { incomeData: any[], expenseData: any[] };
    currentMonthEntries: Entry[];
    recurringEntryGroups: { id: string; description: string; count: number; totalAmount: number; firstDate: Date; }[];

    // Handlers
    handlePrevMonth: () => void;
    handleNextMonth: () => void;
    handleSelectMonth: (monthIndex: number) => void;
    handleToggleChartView: () => void;
    handleOpenEntryModal: (day: number) => void;
    handleOpenPurchaseModalFromEntry: () => void;
    handleOpenEntryModalFromDayDetail: (day: number) => void;
    handleOpenDayDetailModal: (day: number) => void;
    handleCloseModals: () => void;
    handleAddEntry: (e: React.FormEvent) => Promise<void>;
    handleAddCategory: (e: React.FormEvent) => Promise<void>;
    handleOpenPortfolioFromInvestmentModal: () => void;
    handleAddRecurringIncome: () => void;
    handleAddRecurringExpense: () => void;
    handleDeleteEntry: (id: string) => Promise<void>;
    addRecurringEntries: (entriesToAdd: Omit<Entry, 'id'>[]) => Promise<void>;
    handleAddInstallmentPurchase: (description: string, totalAmount: number, installments: number, category: Category, startDate: Date) => Promise<void>;
    handleAddInvestment: (data: { assetId: string, assetName: string, assetSymbol: string, quantity: number, cost: number, date: Date }) => Promise<void>;
    handleDeleteInvestment: (investmentId: string) => Promise<void>;
    handleAddPortfolioAsset: (asset: PortfolioAsset) => Promise<void>;
    handleDeletePortfolioAsset: (assetId: string) => Promise<void>;
    handleDeleteAllEntries: () => Promise<void>;
    handleDeleteRecurringStream: (recurringId: string) => Promise<void>;
    handleAiPromptSubmit: (prompt: string) => Promise<void>;
    handleAddGoal: (goalData: Omit<FinancialGoal, 'id' | 'status'>) => Promise<void>;
    handleDeleteGoal: (goalId: string) => Promise<void>;
    handleAnalyzeGoal: (goal: FinancialGoal, strategy: 'outright' | 'saveup' | 'installments') => void;

    // Setters for UI state
    setViewMode: React.Dispatch<React.SetStateAction<ViewMode>>;
    setIsChartVisible: React.Dispatch<React.SetStateAction<boolean>>;
    setChartDisplayMode: React.Dispatch<React.SetStateAction<ChartDisplayMode>>;
    setMonthPickerModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
    setCategoryModalState: React.Dispatch<React.SetStateAction<boolean>>;
    setPurchaseModalState: React.Dispatch<React.SetStateAction<{ isOpen: boolean; initialDate: Date | null; }>>;
    setInvestmentModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
    setAddPortfolioAssetModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
    setAiPromptModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
    setBulkDeleteModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
    setRecurringIncomeModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
    setRecurringExpenseModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
    setFixedIncomeSimulatorModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
    setFinancialGoalsModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
    setNewEntryType: React.Dispatch<React.SetStateAction<EntryType>>;
    setNewEntryCategory: React.Dispatch<React.SetStateAction<string>>;
    setNewEntryAmount: React.Dispatch<React.SetStateAction<string>>;
    setNewCategoryType: React.Dispatch<React.SetStateAction<EntryType>>;
    setNewCategoryName: React.Dispatch<React.SetStateAction<string>>;
    setNewCategoryIcon: React.Dispatch<React.SetStateAction<string>>;
    setRecurringIncomeAmount: React.Dispatch<React.SetStateAction<string>>;
    setRecurringIncomeCategory: React.Dispatch<React.SetStateAction<string>>;
    setRecurringIncomeFrequency: React.Dispatch<React.SetStateAction<'monthly' | 'weekly'>>;
    setRecurringIncomeDay: React.Dispatch<React.SetStateAction<string>>;
    setRecurringIncomeWeekday: React.Dispatch<React.SetStateAction<number>>;
    setRecurringIncomeStartMonth: React.Dispatch<React.SetStateAction<number>>;
    setRecurringIncomeStartYear: React.Dispatch<React.SetStateAction<number>>;
    setRecurringIncomeDuration: React.Dispatch<React.SetStateAction<string>>;
    setRecurringExpenseTotalAmount: React.Dispatch<React.SetStateAction<string>>;
    setRecurringExpenseInstallments: React.Dispatch<React.SetStateAction<string>>;
    setRecurringExpenseCategory: React.Dispatch<React.SetStateAction<string>>;
    setRecurringExpenseDay: React.Dispatch<React.SetStateAction<string>>;
    setRecurringExpenseStartMonth: React.Dispatch<React.SetStateAction<number>>;
    setRecurringExpenseStartYear: React.Dispatch<React.SetStateAction<number>>;

    // Constants
    MONTHS: string[];
    AVAILABLE_ICONS: string[];
}

const UIContext = createContext<UIContextType | undefined>(undefined);

const UIProviderContent: React.FC<{children: ReactNode}> = ({ children }) => {
    const { user, localProfile, handleLogout } = useAuth();
    const { 
        dataService, loading: dataLoading,
        categories, setCategories,
        entries, setEntries,
        investments, setInvestments,
        portfolioAssets, setPortfolioAssets,
        financialGoals, setFinancialGoals,
        portfolioCurrentValue
    } = useData();

    // UI State
    const [currentDate, setCurrentDate] = useState(new Date());
    const [entryModalState, setEntryModalState] = useState<{isOpen: boolean, day: number | null}>({ isOpen: false, day: null });
    const [categoryModalState, setCategoryModalState] = useState<boolean>(false);
    const [dayDetailModalState, setDayDetailModalState] = useState<{isOpen: boolean, day: number | null}>({ isOpen: false, day: null });
    const [monthPickerModalOpen, setMonthPickerModalOpen] = useState(false);
    const [bulkDeleteModalOpen, setBulkDeleteModalOpen] = useState(false);
    const [purchaseModalState, setPurchaseModalState] = useState<{ isOpen: boolean; initialDate: Date | null }>({ isOpen: false, initialDate: null });
    const [investmentModalOpen, setInvestmentModalOpen] = useState(false);
    const [addPortfolioAssetModalOpen, setAddPortfolioAssetModalOpen] = useState(false);
    const [aiPromptModalOpen, setAiPromptModalOpen] = useState(false);
    const [recurringIncomeModalOpen, setRecurringIncomeModalOpen] = useState(false);
    const [recurringExpenseModalOpen, setRecurringExpenseModalOpen] = useState(false);
    const [fixedIncomeSimulatorModalOpen, setFixedIncomeSimulatorModalOpen] = useState(false);
    const [financialGoalsModalOpen, setFinancialGoalsModalOpen] = useState(false);
    const [viewMode, setViewMode] = useState<ViewMode>('card');
    const [chartViewMode, setChartViewMode] = useState<'monthly' | 'annual'>('monthly');
    const [isChartVisible, setIsChartVisible] = useState(true);
    const [chartDisplayMode, setChartDisplayMode] = useState<ChartDisplayMode>('balance');
    const [goalAnalysisResults, setGoalAnalysisResults] = useState<Map<string, GoalAnalysisResult>>(new Map());
    const [isGoalAnalysisLoading, setIsGoalAnalysisLoading] = useState(false);

    // Form State
    const [newEntryType, setNewEntryType] = useState<EntryType>(EntryType.SAIDA);
    const [newEntryCategory, setNewEntryCategory] = useState('');
    const [newEntryAmount, setNewEntryAmount] = useState('');
    const [newCategoryType, setNewCategoryType] = useState<EntryType>(EntryType.SAIDA);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [newCategoryIcon, setNewCategoryIcon] = useState(AVAILABLE_ICONS[0]);
    const [recurringIncomeAmount, setRecurringIncomeAmount] = useState('');
    const [recurringIncomeCategory, setRecurringIncomeCategory] = useState('');
    const [recurringIncomeFrequency, setRecurringIncomeFrequency] = useState<'monthly' | 'weekly'>('monthly');
    const [recurringIncomeDay, setRecurringIncomeDay] = useState('5');
    const [recurringIncomeWeekday, setRecurringIncomeWeekday] = useState(1);
    const [recurringIncomeStartMonth, setRecurringIncomeStartMonth] = useState(new Date().getMonth());
    const [recurringIncomeStartYear, setRecurringIncomeStartYear] = useState(new Date().getFullYear());
    const [recurringIncomeDuration, setRecurringIncomeDuration] = useState('12');
    const [recurringExpenseTotalAmount, setRecurringExpenseTotalAmount] = useState('');
    const [recurringExpenseInstallments, setRecurringExpenseInstallments] = useState('12');
    const [recurringExpenseCategory, setRecurringExpenseCategory] = useState('');
    const [recurringExpenseDay, setRecurringExpenseDay] = useState('10');
    const [recurringExpenseStartMonth, setRecurringExpenseStartMonth] = useState(new Date().getMonth());
    const [recurringExpenseStartYear, setRecurringExpenseStartYear] = useState(new Date().getFullYear());


    const incomeCategories = useMemo(() => categories.filter(c => c.type === EntryType.ENTRADA), [categories]);
    const expenseCategories = useMemo(() => categories.filter(c => c.type === EntryType.SAIDA), [categories]);
    const availableCategories = useMemo(() => newEntryType === EntryType.ENTRADA ? incomeCategories : expenseCategories, [newEntryType, incomeCategories, expenseCategories]);
    
    useEffect(() => {
        if (availableCategories.length > 0) {
            setNewEntryCategory(availableCategories[0].id);
        }
    }, [availableCategories]);
    
    const recurringExpenseInstallmentValue = useMemo(() => {
        const amount = parseFloat(recurringExpenseTotalAmount);
        const count = parseInt(recurringExpenseInstallments, 10);
        if (!isNaN(amount) && amount > 0 && !isNaN(count) && count > 0) {
          return (amount / count).toFixed(2);
        }
        return '0.00';
    }, [recurringExpenseTotalAmount, recurringExpenseInstallments]);

    // --- Date and Calendar Logic ---
    const handlePrevMonth = useCallback(() => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() - 1, 1)), []);
    const handleNextMonth = useCallback(() => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() + 1, 1)), []);
    const handleSelectMonth = useCallback((monthIndex: number) => {
        setCurrentDate(d => new Date(d.getFullYear(), monthIndex, 1));
        setMonthPickerModalOpen(false);
    }, []);
    const handleToggleChartView = useCallback(() => setChartViewMode(prev => prev === 'monthly' ? 'annual' : 'monthly'), []);

    const daysInMonth = useMemo(() => new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate(), [currentDate]);
    const firstDayOfMonth = useMemo(() => new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay(), [currentDate]);

    // --- Modal Handlers ---
    const handleOpenEntryModal = useCallback((day: number) => {
        setEntryModalState({ isOpen: true, day });
        setNewEntryAmount('');
        setNewEntryType(EntryType.SAIDA);
    }, []);
    
    const handleOpenPurchaseModalFromEntry = useCallback(() => {
      if (!entryModalState.day) return;
      const purchaseDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), entryModalState.day);
      setEntryModalState({ isOpen: false, day: null });
      setPurchaseModalState({ isOpen: true, initialDate: purchaseDate });
    }, [entryModalState.day, currentDate]);

    const handleOpenEntryModalFromDayDetail = useCallback((day: number) => {
        setDayDetailModalState({ isOpen: false, day: null });
        handleOpenEntryModal(day);
    }, [handleOpenEntryModal]);

    const handleOpenDayDetailModal = useCallback((day: number) => setDayDetailModalState({ isOpen: true, day }), []);
    const handleCloseModals = useCallback(() => {
        setEntryModalState({ isOpen: false, day: null });
        setCategoryModalState(false);
        setDayDetailModalState({ isOpen: false, day: null });
        setMonthPickerModalOpen(false);
        setBulkDeleteModalOpen(false);
        setPurchaseModalState({ isOpen: false, initialDate: null });
        setInvestmentModalOpen(false);
        setAddPortfolioAssetModalOpen(false);
        setAiPromptModalOpen(false);
        setRecurringIncomeModalOpen(false);
        setRecurringExpenseModalOpen(false);
        setFixedIncomeSimulatorModalOpen(false);
        setFinancialGoalsModalOpen(false);
    }, []);
    
    const handleOpenPortfolioFromInvestmentModal = useCallback(() => {
        setInvestmentModalOpen(false);
        setAddPortfolioAssetModalOpen(true);
    }, []);
    
    // --- Data Aggregation and Charting ---
    const { totalEntradas, totalSaidas, saldoFinal, chartData, currentMonthEntries } = useMemo(() => {
        const currentMonth = currentDate.getMonth();
        const currentYear = currentDate.getFullYear();
        
        // Calculate starting balance from all previous transactions
        const firstDayOfCurrentMonth = new Date(currentYear, currentMonth, 1);
        const initialBalance = entries.reduce((acc, entry) => {
            const entryDate = new Date(entry.year, entry.month, entry.day);
            if (entryDate < firstDayOfCurrentMonth) {
                return acc + (entry.type === EntryType.ENTRADA ? entry.amount : -entry.amount);
            }
            return acc;
        }, 0);

        const entriesForMonth = entries.filter(e => e.month === currentMonth && e.year === currentYear);

        let entradas = 0;
        let saidas = 0;
        entriesForMonth.forEach(entry => {
            if (entry.type === EntryType.ENTRADA) entradas += entry.amount;
            else saidas += entry.amount;
        });

        const data: ChartData[] = [];
        let saldoAcumulado = initialBalance; // Start with the balance from previous months
        for (let day = 1; day <= daysInMonth; day++) {
            const entriesForDay = entriesForMonth.filter(entry => entry.day === day);
            const dailyChange = entriesForDay.reduce((acc, entry) => {
                return acc + (entry.type === EntryType.ENTRADA ? entry.amount : -entry.amount);
            }, 0);
            saldoAcumulado += dailyChange;
            data.push({ x: `Dia ${day}`, Saldo: parseFloat(saldoAcumulado.toFixed(2)) });
        }

        return {
            totalEntradas: entradas,
            totalSaidas: saidas,
            saldoFinal: saldoAcumulado + portfolioCurrentValue,
            chartData: data,
            currentMonthEntries: entriesForMonth
        };
    }, [entries, currentDate, daysInMonth, portfolioCurrentValue]);

    const annualChartData = useMemo(() => {
        const year = currentDate.getFullYear();
        const data: ChartData[] = [];
        
        // Calculate starting balance from all previous years
        const initialBalance = entries.reduce((acc, entry) => {
            if (entry.year < year) {
                return acc + (entry.type === EntryType.ENTRADA ? entry.amount : -entry.amount);
            }
            return acc;
        }, 0);

        let runningBalance = initialBalance; // Start with the correct balance
        
        const monthlyChanges: { [month: number]: number } = {};
        entries.filter(e => e.year === year).forEach(e => {
            monthlyChanges[e.month] = (monthlyChanges[e.month] || 0) + (e.type === EntryType.ENTRADA ? e.amount : -e.amount);
        });

        for (let month = 0; month < 12; month++) {
            runningBalance += monthlyChanges[month] || 0;
            data.push({ x: MONTHS[month], Saldo: parseFloat(runningBalance.toFixed(2)) });
        }
        return data;
    }, [entries, currentDate]);
    
    const annualChartTitle = useMemo(() => `Ano de ${currentDate.getFullYear()}`, [currentDate]);

    const pieChartData = useMemo(() => {
        const incomeByCategory: { [key: string]: { name: string; value: number; color: string; } } = {};
        const expenseByCategory: { [key: string]: { name: string; value: number; color: string; } } = {};

        currentMonthEntries.forEach(entry => {
            const category = categories.find(c => c.id === entry.categoryId);
            if (!category) return;

            if (entry.type === EntryType.ENTRADA) {
                if (!incomeByCategory[category.id]) {
                    incomeByCategory[category.id] = { name: category.name, value: 0, color: category.color };
                }
                incomeByCategory[category.id].value += entry.amount;
            } else {
                 if (!expenseByCategory[category.id]) {
                    expenseByCategory[category.id] = { name: category.name, value: 0, color: category.color };
                }
                expenseByCategory[category.id].value += entry.amount;
            }
        });

        return {
            incomeData: Object.values(incomeByCategory).sort((a, b) => b.value - a.value),
            expenseData: Object.values(expenseByCategory).sort((a, b) => b.value - a.value),
        }
    }, [currentMonthEntries, categories]);
    
    const selectedDayData = useMemo(() => {
        if (!dayDetailModalState.day) return null;
        const day = dayDetailModalState.day;
        const entriesForDay = currentMonthEntries.filter(entry => entry.day === day);
        return { day, entries: entriesForDay };
    }, [dayDetailModalState.day, currentMonthEntries]);

    // --- CRUD Handlers ---
    const handleAddEntry = useCallback(async (e: React.FormEvent) => {
        e.preventDefault();
        if (!dataService || !entryModalState.day) return;
        const amount = parseFloat(newEntryAmount);
        if (isNaN(amount) || amount <= 0 || !newEntryCategory) return;
        
        try {
            const newEntryData: Omit<Entry, 'id'> = {
                day: entryModalState.day,
                month: currentDate.getMonth(),
                year: currentDate.getFullYear(),
                amount,
                categoryId: newEntryCategory,
                type: newEntryType,
            };
            const addedEntry = await dataService.addEntry(newEntryData);
            setEntries(prev => [...prev, addedEntry].sort((a,b) => new Date(a.year, a.month, a.day).getTime() - new Date(b.year, b.month, b.day).getTime()));
            handleCloseModals();
        } catch (error) {
            console.error("Failed to add entry:", error);
        }
    }, [dataService, newEntryAmount, newEntryCategory, newEntryType, entryModalState.day, currentDate, setEntries, handleCloseModals]);

    const handleDeleteEntry = useCallback(async (id: string) => {
        if (!dataService) return;
        try {
            await dataService.deleteEntry(id);
            setEntries(prev => prev.filter(e => e.id !== id));
        } catch (error) {
            console.error("Failed to delete entry:", error);
        }
    }, [dataService, setEntries]);

    const handleAddCategory = useCallback(async (e: React.FormEvent) => {
        e.preventDefault();
        if (!dataService || !newCategoryName.trim()) return;
        try {
            const newCategoryData: Omit<Category, 'id'> = {
                name: newCategoryName,
                type: newCategoryType,
                color: TAILWIND_COLOR_PALETTE[Math.floor(Math.random() * TAILWIND_COLOR_PALETTE.length)],
                icon: newCategoryIcon,
            };
            const addedCategory = await dataService.addCategory(newCategoryData);
            setCategories(prev => [...prev, addedCategory]);
            handleCloseModals();
        } catch (error) {
            console.error("Failed to add category:", error);
        }
    }, [dataService, newCategoryName, newCategoryType, newCategoryIcon, setCategories, handleCloseModals]);
    
    // --- Recurring Entries Logic ---
    const addRecurringEntries = useCallback(async (entriesToAdd: Omit<Entry, 'id'>[]) => {
        if (!dataService || entriesToAdd.length === 0) return;
        try {
            const newEntries = await dataService.addRecurringEntries(entriesToAdd);
            setEntries(prev => [...prev, ...newEntries].sort((a,b) => new Date(a.year, a.month, a.day).getTime() - new Date(b.year, b.month, b.day).getTime()));
        } catch (error) {
            console.error("Failed to add recurring entries:", error);
        }
    }, [dataService, setEntries]);

    const handleAddInstallmentPurchase = useCallback(async (description: string, totalAmount: number, installments: number, category: Category, startDate: Date) => {
        const amountPerInstallment = parseFloat((totalAmount / installments).toFixed(2));
        const entriesToAdd: Omit<Entry, 'id'>[] = [];
        const recurringId = `rec-exp-${Date.now()}`;
        
        for (let i = 0; i < installments; i++) {
            const date = new Date(startDate.getFullYear(), startDate.getMonth() + i, startDate.getDate());
            entriesToAdd.push({
                day: date.getDate(),
                month: date.getMonth(),
                year: date.getFullYear(),
                amount: amountPerInstallment,
                categoryId: category.id,
                type: EntryType.SAIDA,
                recurringId,
                recurringDescription: `${description} - ${i+1}/${installments}`
            });
        }
        await addRecurringEntries(entriesToAdd);
        setPurchaseModalState({isOpen: false, initialDate: null});
    }, [addRecurringEntries, setPurchaseModalState]);
    
    const handleAddRecurringIncome = useCallback(() => {
        const amount = parseFloat(recurringIncomeAmount);
        const dayOfMonth = parseInt(recurringIncomeDay, 10);
        const durationMonths = parseInt(recurringIncomeDuration, 10);
        if (isNaN(amount) || !recurringIncomeCategory || isNaN(durationMonths)) return;

        const entriesToAdd: Omit<Entry, 'id'>[] = [];
        const recurringId = `rec-in-${Date.now()}`;
        const description = `${incomeCategories.find(c=>c.id === recurringIncomeCategory)?.name || 'Renda'} Recorrente`;

        const startDate = new Date(recurringIncomeStartYear, recurringIncomeStartMonth, 1);

        for (let i = 0; i < durationMonths; i++) {
            const date = new Date(startDate.getFullYear(), startDate.getMonth() + i, 1);
            if (recurringIncomeFrequency === 'monthly') {
                const effectiveDay = Math.min(dayOfMonth, new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate());
                entriesToAdd.push({
                    day: effectiveDay,
                    month: date.getMonth(),
                    year: date.getFullYear(),
                    amount,
                    categoryId: recurringIncomeCategory,
                    type: EntryType.ENTRADA,
                    recurringId,
                    recurringDescription: description
                });
            } else { // weekly
                 let currentDay = new Date(date.getFullYear(), date.getMonth(), 1);
                 while(currentDay.getMonth() === date.getMonth()){
                     if(currentDay.getDay() === recurringIncomeWeekday){
                         entriesToAdd.push({
                            day: currentDay.getDate(),
                            month: currentDay.getMonth(),
                            year: currentDay.getFullYear(),
                            amount,
                            categoryId: recurringIncomeCategory,
                            type: EntryType.ENTRADA,
                            recurringId,
                            recurringDescription: `${description} (Semanal)`
                         });
                     }
                     currentDay.setDate(currentDay.getDate() + 1);
                 }
            }
        }
        addRecurringEntries(entriesToAdd);
        handleCloseModals();
    }, [recurringIncomeAmount, recurringIncomeCategory, recurringIncomeFrequency, recurringIncomeDay, recurringIncomeWeekday, recurringIncomeStartMonth, recurringIncomeStartYear, recurringIncomeDuration, incomeCategories, addRecurringEntries, handleCloseModals]);

    const handleAddRecurringExpense = useCallback(() => {
        const totalAmount = parseFloat(recurringExpenseTotalAmount);
        const installments = parseInt(recurringExpenseInstallments, 10);
        const dayOfMonth = parseInt(recurringExpenseDay, 10);
        const category = expenseCategories.find(c => c.id === recurringExpenseCategory);

        if (isNaN(totalAmount) || isNaN(installments) || !category || isNaN(dayOfMonth)) return;

        const description = `${category.name} (${installments}x)`;
        const startDate = new Date(recurringExpenseStartYear, recurringExpenseStartMonth, dayOfMonth);
        
        handleAddInstallmentPurchase(description, totalAmount, installments, category, startDate);
        handleCloseModals();
    }, [recurringExpenseTotalAmount, recurringExpenseInstallments, recurringExpenseCategory, recurringExpenseDay, recurringExpenseStartMonth, recurringExpenseStartYear, expenseCategories, handleAddInstallmentPurchase, handleCloseModals]);

    // --- Bulk/Recurring Deletion ---
    const handleDeleteRecurringStream = useCallback(async (recurringId: string) => {
        if (!dataService) return;
        try {
            await dataService.deleteEntriesByRecurringId(recurringId);
            setEntries(prev => prev.filter(e => e.recurringId !== recurringId));
        } catch (error) {
            console.error(`Failed to delete recurring stream ${recurringId}:`, error);
        }
    }, [dataService, setEntries]);

    const handleDeleteAllEntries = useCallback(async () => {
        if (!dataService) return;
        try {
            await dataService.deleteAllEntries();
            await dataService.deleteAllInvestments();
            await dataService.deleteAllPortfolioAssets();
            await dataService.deleteAllFinancialGoals();
            setEntries([]);
            setInvestments([]);
            setPortfolioAssets([]);
            setFinancialGoals([]);
            handleCloseModals();
        } catch(error) {
            console.error("Failed to delete all data:", error);
        }
    }, [dataService, setEntries, setInvestments, setPortfolioAssets, setFinancialGoals, handleCloseModals]);
    
    const recurringEntryGroups = useMemo(() => {
        const groups: { [id: string]: { description: string; count: number; totalAmount: number; dates: Date[] } } = {};
        entries.forEach(entry => {
            if (entry.recurringId && entry.recurringDescription) {
                if (!groups[entry.recurringId]) {
                    const baseDescription = entry.recurringDescription.split(' - ')[0].split(' (')[0];
                    groups[entry.recurringId] = { description: baseDescription, count: 0, totalAmount: 0, dates: [] };
                }
                groups[entry.recurringId].count++;
                groups[entry.recurringId].totalAmount += entry.amount;
                groups[entry.recurringId].dates.push(new Date(entry.year, entry.month, entry.day));
            }
        });

        return Object.entries(groups).map(([id, data]) => ({
            id,
            ...data,
            firstDate: new Date(Math.min(...data.dates.map(d => d.getTime()))),
        })).sort((a, b) => a.firstDate.getTime() - b.firstDate.getTime());
    }, [entries]);

    // --- Investment Logic ---
    const { totalInvestido, lucroPrejuizo, variacaoPortfolio } = useMemo(() => {
        const totalCost = investments.reduce((sum, inv) => {
            const entry = entries.find(e => e.id === inv.linkedEntryId);
            return sum + (entry?.amount || 0);
        }, 0);
        
        const profitLoss = portfolioCurrentValue - totalCost;
        const variation = totalCost > 0 ? (profitLoss / totalCost) * 100 : 0;

        return {
            totalInvestido: totalCost,
            lucroPrejuizo: profitLoss,
            variacaoPortfolio: variation
        };
    }, [investments, entries, portfolioCurrentValue]);
    
    const [investmentChartData, setInvestmentChartData] = useState<any[]>([]);
    const [investmentChartAssets, setInvestmentChartAssets] = useState<{ id: string; name: string; symbol: string; }[]>([]);
    const [isInvestmentChartLoading, setIsInvestmentChartLoading] = useState(false);

    useEffect(() => {
        if (chartDisplayMode !== 'investment' || investments.length === 0) {
            setInvestmentChartData([]);
            setInvestmentChartAssets([]);
            return;
        }

        const generateChart = async () => {
            setIsInvestmentChartLoading(true);
            
            const assetsInPortfolio = [...new Map(investments.map(item => [item.assetId, { id: item.assetId, name: item.assetName, symbol: item.assetSymbol }])).values()];
            setInvestmentChartAssets(assetsInPortfolio);
            
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

            const historicalDataPromises = assetsInPortfolio.map(asset => getHistoricalDataCC(asset.symbol.toUpperCase(), 30));
            const historicalDataBySymbol = (await Promise.all(historicalDataPromises)).reduce((acc, data, index) => {
                const symbol = assetsInPortfolio[index].symbol.toUpperCase();
                acc[symbol] = new Map(data.map(d => [new Date(d.timestamp).toDateString(), d.price]));
                return acc;
            }, {} as { [symbol: string]: Map<string, number> });

            const chartPoints: { [dateStr: string]: { x: string; [assetId: string]: number | string | null } } = {};

            for (let i = 0; i <= 30; i++) {
                const date = new Date();
                date.setDate(date.getDate() - i);
                const dateStr = date.toDateString();
                const formattedDate = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
                chartPoints[dateStr] = { x: formattedDate };

                assetsInPortfolio.forEach(asset => {
                    const investmentsForAsset = investments.filter(inv => inv.assetId === asset.id);
                    let totalQuantityOnDate = 0;
                    
                    investmentsForAsset.forEach(inv => {
                        const linkedEntry = entries.find(e => e.id === inv.linkedEntryId);
                        if (linkedEntry) {
                            const investmentDate = new Date(linkedEntry.year, linkedEntry.month, linkedEntry.day);
                            if (investmentDate <= date) {
                                totalQuantityOnDate += inv.quantity;
                            }
                        }
                    });

                    const priceOnDate = historicalDataBySymbol[asset.symbol.toUpperCase()]?.get(dateStr);
                    chartPoints[dateStr][asset.id] = priceOnDate ? totalQuantityOnDate * priceOnDate : null;
                });
            }
            
            setInvestmentChartData(Object.values(chartPoints).reverse());
            setIsInvestmentChartLoading(false);
        };
        generateChart();
    }, [chartDisplayMode, investments, entries]);

    const handleAddInvestment = useCallback(async (data: { assetId: string, assetName: string, assetSymbol: string, quantity: number, cost: number, date: Date }) => {
        if (!dataService) return;
        const { assetId, assetName, assetSymbol, quantity, cost, date } = data;
        
        try {
            const investmentCategory = categories.find(c => normalizeString(c.name).includes('investimento') && c.type === EntryType.SAIDA);
            if (!investmentCategory) {
                alert("Crie uma categoria de 'Investimentos' do tipo 'Saída' primeiro.");
                return;
            }
            const entryData: Omit<Entry, 'id'> = {
                day: date.getDate(),
                month: date.getMonth(),
                year: date.getFullYear(),
                amount: cost,
                categoryId: investmentCategory.id,
                type: EntryType.SAIDA,
                recurringDescription: `Compra de ${assetName}`
            };
            const newEntry = await dataService.addEntry(entryData);
            setEntries(prev => [...prev, newEntry]);

            const investmentData: Omit<Investment, 'id'> = {
                linkedEntryId: newEntry.id,
                assetId,
                assetSymbol,
                assetName,
                quantity
            };
            const newInvestment = await dataService.addInvestment(investmentData);
            setInvestments(prev => [...prev, newInvestment]);
            
            handleCloseModals();
        } catch (error) {
            console.error("Failed to add investment", error);
        }
    }, [dataService, categories, setEntries, setInvestments, handleCloseModals]);

    const handleDeleteInvestment = useCallback(async (investmentId: string) => {
        if (!dataService) return;
        const investmentToDelete = investments.find(i => i.id === investmentId);
        if (!investmentToDelete) return;

        try {
            await dataService.deleteInvestment(investmentId);
            setInvestments(prev => prev.filter(i => i.id !== investmentId));

            await dataService.deleteEntry(investmentToDelete.linkedEntryId);
            setEntries(prev => prev.filter(e => e.id !== investmentToDelete.linkedEntryId));
        } catch (error) {
            console.error("Failed to delete investment:", error);
        }
    }, [dataService, investments, setEntries, setInvestments]);

    const handleAddPortfolioAsset = useCallback(async (asset: PortfolioAsset) => {
        if (!dataService) return;
        try {
            await dataService.addPortfolioAsset(asset);
            setPortfolioAssets(prev => {
                if (!prev.some(a => a.id === asset.id)) return [...prev, asset];
                return prev;
            });
        } catch (error) {
            console.error("Failed to add portfolio asset:", error);
        }
    }, [dataService, setPortfolioAssets]);

    const handleDeletePortfolioAsset = useCallback(async (assetId: string) => {
        if (!dataService) return;
        try {
            await dataService.deletePortfolioAsset(assetId);
            setPortfolioAssets(prev => prev.filter(a => a.id !== assetId));
        } catch (error) {
            console.error("Failed to delete portfolio asset:", error);
        }
    }, [dataService, setPortfolioAssets]);
    
    // --- AI Prompt Handler ---
    const handleAiPromptSubmit = useCallback(async (prompt: string) => {
        if (!dataService) throw new Error("Serviço de dados não disponível.");

        const commands = await processFinancialPrompt(prompt);
        
        for (const command of commands) {
            if (command.action === 'ADD') {
                const categoryNameNorm = normalizeString(command.category_name);
                let category = categories.find(c => normalizeString(c.name) === categoryNameNorm && c.type === command.type);

                if (!category) {
                    const newCategoryData: Omit<Category, 'id'> = {
                        name: command.category_name,
                        type: command.type,
                        color: TAILWIND_COLOR_PALETTE[Math.floor(Math.random() * TAILWIND_COLOR_PALETTE.length)],
                        icon: 'sparkles',
                    };
                    category = await dataService.addCategory(newCategoryData);
                    setCategories(prev => [...prev, category!]);
                }
                
                const date = parseRelativeDate(command.date || 'hoje');
                
                if (command.installments && command.installments > 1) {
                    await handleAddInstallmentPurchase(command.description || command.category_name, command.amount, command.installments, category, date);
                } else {
                    const newEntryData: Omit<Entry, 'id'> = {
                        day: date.getDate(),
                        month: date.getMonth(),
                        year: date.getFullYear(),
                        amount: command.amount,
                        categoryId: category.id,
                        type: command.type,
                        recurringDescription: command.description
                    };
                    const addedEntry = await dataService.addEntry(newEntryData);
                    setEntries(prev => [...prev, addedEntry]);
                }

            } else if (command.action === 'REMOVE') {
                if (!command.description_to_match) continue;
                
                const descriptionNorm = normalizeString(command.description_to_match);
                const entryToRemove = entries.find(e => e.recurringDescription && normalizeString(e.recurringDescription).includes(descriptionNorm));
                
                if (entryToRemove?.recurringId) {
                    await handleDeleteRecurringStream(entryToRemove.recurringId);
                } else if (entryToRemove) {
                    await handleDeleteEntry(entryToRemove.id);
                }
            }
        }
        handleCloseModals();
    }, [dataService, categories, entries, handleAddInstallmentPurchase, handleDeleteRecurringStream, handleDeleteEntry, setCategories, setEntries, handleCloseModals]);
    
    // --- Financial Goals Handlers ---
    const handleAddGoal = useCallback(async (goalData: Omit<FinancialGoal, 'id' | 'status'>) => {
        if (!dataService) return;
        const newGoalData: Omit<FinancialGoal, 'id'> = { ...goalData, status: 'active' };
        try {
            const newGoal = await dataService.addFinancialGoal(newGoalData);
            setFinancialGoals(prev => [...prev, newGoal]);
        } catch (error) {
            console.error("Failed to add financial goal:", error);
        }
    }, [dataService, setFinancialGoals]);

    const handleDeleteGoal = useCallback(async (goalId: string) => {
        if (!dataService) return;
        try {
            await dataService.deleteFinancialGoal(goalId);
            setFinancialGoals(prev => prev.filter(g => g.id !== goalId));
        } catch (error) {
            console.error("Failed to delete financial goal:", error);
        }
    }, [dataService, setFinancialGoals]);
    
    const handleAnalyzeGoal = useCallback(async (goal: FinancialGoal, strategy: 'outright' | 'saveup' | 'installments') => {
        setGoalAnalysisResults(prev => new Map(prev).set(goal.id, { goalId: goal.id, strategy, canAfford: false, message: 'Analisando...' }));
        setIsGoalAnalysisLoading(true);
    
        // Short delay to allow UI to update
        await new Promise(resolve => setTimeout(resolve, 50));
        
        const monthlyTotals: { [key: string]: { income: number, expense: number }} = {};
        entries.forEach(e => {
          if (e.recurringId) {
            const key = `${e.year}-${e.month}`;
            if (!monthlyTotals[key]) {
              monthlyTotals[key] = { income: 0, expense: 0 };
            }
            if (e.type === EntryType.ENTRADA) {
              monthlyTotals[key].income += e.amount;
            } else {
              monthlyTotals[key].expense += e.amount;
            }
          }
        });
    
        const monthKeys = Object.keys(monthlyTotals);
        const averageMonthlySurplus = monthKeys.length > 0
          ? monthKeys.reduce((acc, key) => acc + (monthlyTotals[key].income - monthlyTotals[key].expense), 0) / monthKeys.length
          : 0;
    
        let result: GoalAnalysisResult;
        const MAX_MONTHS = 12 * 20; // 20 years limit for projections
        const today = new Date();
    
        if (strategy === 'outright') {
            if (averageMonthlySurplus <= 0) {
                result = { goalId: goal.id, strategy, canAfford: false, message: "Com seu saldo recorrente atual, não é possível comprar à vista no futuro." };
            } else {
                let projectedBalance = saldoFinal;
                let months = 0;
                while (projectedBalance < goal.amount && months < MAX_MONTHS) {
                    projectedBalance += averageMonthlySurplus;
                    months++;
                }
    
                if (projectedBalance >= goal.amount) {
                    const targetDate = new Date(today.getFullYear(), today.getMonth() + months, 1);
                    const targetMonth = targetDate.toLocaleString('pt-BR', { month: 'long' });
                    const targetYear = targetDate.getFullYear();
                    result = { goalId: goal.id, strategy, canAfford: true, message: `Você poderá comprar à vista em ${targetMonth} de ${targetYear}.` };
                } else {
                    result = { goalId: goal.id, strategy, canAfford: false, message: "Com seu saldo recorrente atual, levaria mais de 20 anos para comprar à vista." };
                }
            }
        } else if (strategy === 'saveup') {
            if (averageMonthlySurplus <= 0) {
                result = { goalId: goal.id, strategy, canAfford: false, message: "Você não possui um saldo positivo recorrente para juntar dinheiro." };
            } else {
                const MONTHLY_INTEREST_RATE = 0.0085; // ~10.7% a.a., simulating 100% CDI
                let savedAmount = 0;
                let months = 0;
                let totalInvested = 0;
                const chartData: ChartData[] = [{ x: 'Início', Saldo: 0 }];
    
                while (savedAmount < goal.amount && months < MAX_MONTHS) {
                    months++;
                    savedAmount += averageMonthlySurplus;
                    totalInvested += averageMonthlySurplus;
                    savedAmount *= (1 + MONTHLY_INTEREST_RATE);
                    chartData.push({ x: `Mês ${months}`, Saldo: parseFloat(savedAmount.toFixed(2)) });
                }
    
                if (savedAmount >= goal.amount) {
                    const years = Math.floor(months / 12);
                    const remainingMonths = months % 12;
                    result = { 
                        goalId: goal.id, 
                        strategy, 
                        canAfford: true, 
                        message: `Juntando e investindo, você alcançará sua meta em ${years} anos e ${remainingMonths} meses.`,
                        chartData,
                        totalInvested,
                        totalInterest: savedAmount - totalInvested
                    };
                } else {
                     result = { goalId: goal.id, strategy, canAfford: false, message: "Levaria mais de 20 anos para atingir sua meta juntando e investindo." };
                }
            }
        } else { // installments
            const monthlyPayment = goal.amount / goal.targetInstallments;
            const surplusAfterPayment = averageMonthlySurplus - monthlyPayment;
    
            if (surplusAfterPayment < 0) {
                result = { goalId: goal.id, strategy, canAfford: false, message: `Seu saldo mensal de R$ ${averageMonthlySurplus.toFixed(2)} não comporta uma parcela de R$ ${monthlyPayment.toFixed(2)}.` };
            } else {
                let projectedBalance = saldoFinal;
                let canAfford = true;
                for (let i = 0; i < goal.targetInstallments; i++) {
                    projectedBalance += averageMonthlySurplus - monthlyPayment;
                    if (projectedBalance < 0) {
                        canAfford = false;
                        break;
                    }
                }
                if (canAfford) {
                     result = { goalId: goal.id, strategy, canAfford: true, message: `Sim! Seu saldo mensal comporta a parcela de R$ ${monthlyPayment.toFixed(2)}. Seu saldo livre será de R$ ${surplusAfterPayment.toFixed(2)}.` };
                } else {
                     result = { goalId: goal.id, strategy, canAfford: false, message: `Embora seu fluxo de caixa mensal seja positivo, assumir esta parcela arrisca negativar seu saldo total.` };
                }
            }
        }
    
        setGoalAnalysisResults(prev => new Map(prev).set(goal.id, result));
        setIsGoalAnalysisLoading(false);
    }, [entries, saldoFinal]);

    const value = {
        user, localProfile, handleLogout,
        categories, entries, investments, portfolioAssets, financialGoals, portfolioCurrentValue,
        viewMode, chartViewMode, isChartVisible, chartDisplayMode, currentDate,
        entryModalState, categoryModalState, dayDetailModalState, monthPickerModalOpen,
        bulkDeleteModalOpen, purchaseModalState, investmentModalOpen, addPortfolioAssetModalOpen,
        aiPromptModalOpen, recurringIncomeModalOpen, recurringExpenseModalOpen, fixedIncomeSimulatorModalOpen,
        financialGoalsModalOpen, goalAnalysisResults, isGoalAnalysisLoading,
        newEntryType, newEntryCategory, newEntryAmount, newCategoryType, newCategoryName,
        newCategoryIcon, recurringIncomeAmount, recurringIncomeCategory, recurringIncomeFrequency, recurringIncomeDay,
        recurringIncomeWeekday, recurringIncomeStartMonth, recurringIncomeStartYear, recurringIncomeDuration,
        recurringExpenseTotalAmount, recurringExpenseInstallments, recurringExpenseCategory,
        recurringExpenseDay, recurringExpenseStartMonth, recurringExpenseStartYear,
        availableCategories, incomeCategories, expenseCategories, recurringExpenseInstallmentValue,
        selectedDayData, annualChartTitle, daysInMonth, firstDayOfMonth, chartData,
        annualChartData, totalEntradas, totalSaidas, saldoFinal, totalInvestido,
        lucroPrejuizo, variacaoPortfolio, isInvestmentChartLoading, investmentChartData,
        investmentChartAssets, pieChartData, currentMonthEntries, recurringEntryGroups,
        handlePrevMonth, handleNextMonth, handleSelectMonth, handleToggleChartView,
        handleOpenEntryModal, handleOpenPurchaseModalFromEntry, handleOpenEntryModalFromDayDetail, handleOpenDayDetailModal,
        handleCloseModals, handleAddEntry, handleAddCategory, handleOpenPortfolioFromInvestmentModal,
        handleAddRecurringIncome, handleAddRecurringExpense, handleDeleteEntry,
        addRecurringEntries, handleAddInstallmentPurchase, handleAddInvestment, handleDeleteInvestment,
        handleAddPortfolioAsset, handleDeletePortfolioAsset, handleDeleteAllEntries,
        handleDeleteRecurringStream, handleAiPromptSubmit, handleAddGoal, handleDeleteGoal, handleAnalyzeGoal,
        setViewMode, setIsChartVisible, setChartDisplayMode, setMonthPickerModalOpen,
        setCategoryModalState, setPurchaseModalState, setInvestmentModalOpen,
        setAddPortfolioAssetModalOpen, setAiPromptModalOpen, setBulkDeleteModalOpen,
        setRecurringIncomeModalOpen, setRecurringExpenseModalOpen, setNewEntryType,
        setNewEntryCategory, setNewEntryAmount, setNewCategoryType, setNewCategoryName,
        setNewCategoryIcon, setRecurringIncomeAmount, setRecurringIncomeCategory,
        setRecurringIncomeFrequency, setRecurringIncomeDay, setRecurringIncomeWeekday,
        setRecurringIncomeStartMonth, setRecurringIncomeStartYear, setRecurringIncomeDuration,
        setRecurringExpenseTotalAmount, setRecurringExpenseInstallments,
        setRecurringExpenseCategory, setRecurringExpenseDay, setRecurringExpenseStartMonth,
        setRecurringExpenseStartYear, setFixedIncomeSimulatorModalOpen, setFinancialGoalsModalOpen,
        MONTHS, AVAILABLE_ICONS
    };
    
    return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export const UIProvider: React.FC<{ children: ReactNode }> = ({ children }) => (
    <DataProvider>
        <UIProviderContent>{children}</UIProviderContent>
    </DataProvider>
);

export const useUI = (): UIContextType => {
    const context = useContext(UIContext);
    if (context === undefined) throw new Error('useUI must be used within a UIProvider');
    return context;
};
