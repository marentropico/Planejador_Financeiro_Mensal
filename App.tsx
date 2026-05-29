

import React from 'react';
import { useAuth } from './contexts/AuthContext';
import { UIProvider, useUI } from './contexts/UIContext';
import { EntryType, Category } from './types';

import FinancialChart from './components/FinancialChart';
import InvestmentChart from './components/InvestmentChart';
import CalendarGrid from './components/CalendarGrid';
import CompactCalendarView from './components/CompactCalendarView';
import TransactionListView from './components/TransactionListView';
import Modal from './components/Modal';
import { CalendarIcon } from './components/icons/CalendarIcon';
import { ViewGridIcon } from './components/icons/ViewGridIcon';
import { Bars3Icon } from './components/icons/Bars3Icon';
import DayCard from './components/DayCard';
import MonthSelector from './components/MonthSelector';
import MonthPickerModal from './components/MonthPickerModal';
import PurchaseModal from './components/PurchaseModal';
import AddInvestmentModal from './components/AddInvestmentModal';
import AddPortfolioAssetModal from './components/AddPortfolioAssetModal';
import { AiPromptModal } from './components/AiPromptModal';
import { Icon } from './components/Icon';
import { ArrowUpCircleIcon } from './components/icons/ArrowUpCircleIcon';
import { ArrowDownCircleIcon } from './components/icons/ArrowDownCircleIcon';
import { PlusIcon } from './components/icons/PlusIcon';
import { ShoppingCartIcon } from './components/icons/ShoppingCartIcon';
import AuthScreen from './components/AuthScreen';
import { LogoutIcon } from './components/icons/LogoutIcon';
import { Cog6ToothIcon } from './components/icons/Cog6ToothIcon';
import { ChevronDownIcon } from './components/icons/ChevronDownIcon';
import { ArrowTrendingUpIcon } from './components/icons/ArrowTrendingUpIcon';
import { ChartBarSquareIcon } from './components/icons/ChartBarSquareIcon';
import { BanknotesIcon } from './components/icons/BanknotesIcon';
import { ChartPieIcon } from './components/icons/ChartPieIcon';
import DistributionView from './components/DistributionView';
import { TrashIcon } from './components/icons/TrashIcon';
import { SparklesIcon } from './components/icons/SparklesIcon';
import FixedIncomeSimulatorModal from './components/FixedIncomeSimulatorModal';
import FinancialGoalsModal from './components/FinancialGoalsModal';
import { ScaleIcon } from './components/icons/ScaleIcon';
import { TrophyIcon } from './components/icons/TrophyIcon';
import { Spinner } from './components/Spinner';


const MainLayout: React.FC = () => {
    const { 
      user, localProfile, handleLogout,
      // Data
      categories, entries, investments, portfolioAssets, financialGoals, portfolioCurrentValue,
      // UI State
      viewMode, chartViewMode, isChartVisible, chartDisplayMode, currentDate,
      entryModalState, categoryModalState, dayDetailModalState, monthPickerModalOpen,
      bulkDeleteModalOpen, purchaseModalState, investmentModalOpen, addPortfolioAssetModalOpen,
      aiPromptModalOpen, recurringIncomeModalOpen, recurringExpenseModalOpen, fixedIncomeSimulatorModalOpen,
      financialGoalsModalOpen, goalAnalysisResults, isGoalAnalysisLoading,
      // Form State
      newEntryType, newEntryCategory, newEntryAmount, newCategoryType, newCategoryName,
      newCategoryIcon, recurringIncomeAmount, recurringIncomeCategory, recurringIncomeFrequency, recurringIncomeDay,
      recurringIncomeWeekday, recurringIncomeStartMonth, recurringIncomeStartYear, recurringIncomeDuration,
      recurringExpenseTotalAmount, recurringExpenseInstallments, recurringExpenseCategory,
      recurringExpenseDay, recurringExpenseStartMonth, recurringExpenseStartYear,
      // Calculated/Derived Data
      availableCategories, incomeCategories, expenseCategories, recurringExpenseInstallmentValue,
      selectedDayData, annualChartTitle, daysInMonth, firstDayOfMonth, chartData,
      annualChartData, totalEntradas, totalSaidas, saldoFinal, totalInvestido,
      lucroPrejuizo, variacaoPortfolio, isInvestmentChartLoading, investmentChartData,
      investmentChartAssets, pieChartData, currentMonthEntries, recurringEntryGroups,
      // Handlers
      handlePrevMonth, handleNextMonth, handleSelectMonth, handleToggleChartView,
      handleOpenEntryModal, handleOpenPurchaseModalFromEntry, handleOpenDayDetailModal, handleOpenEntryModalFromDayDetail,
      handleCloseModals, handleAddEntry, handleAddCategory, handleOpenPortfolioFromInvestmentModal,
      handleAddRecurringIncome, handleAddRecurringExpense, handleDeleteEntry,
      handleAddInstallmentPurchase, handleAddInvestment, handleDeleteInvestment,
      handleAddPortfolioAsset, handleDeletePortfolioAsset, handleDeleteAllEntries,
      handleDeleteRecurringStream, handleAiPromptSubmit, handleAddGoal, handleDeleteGoal, handleAnalyzeGoal,
      // Setters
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
      // Constants
      MONTHS, AVAILABLE_ICONS
    } = useUI();
    
    const WEEKDAYS = [
      { value: 1, label: 'Segunda-feira' },
      { value: 2, label: 'Terça-feira' },
      { value: 3, label: 'Quarta-feira' },
      { value: 4, label: 'Quinta-feira' },
      { value: 5, label: 'Sexta-feira' },
      { value: 6, label: 'Sábado' },
      { value: 0, label: 'Domingo' },
    ];


    return (
    <div className="min-h-screen text-slate-800 dark:text-slate-200 p-4 sm:p-6 lg:p-8 font-sans">
      <header className="mb-8 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div className="text-center sm:text-left">
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">Planejador Financeiro Anual</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            {user ? `Bem-vindo, ${user.displayName || user.email}.` : 
             localProfile ? `Bem-vindo, ${localProfile.name} (Perfil Local).` : 
             'Bem-vindo.'}
          </p>
        </div>
        {(user || localProfile) && (
            <div className="flex items-center gap-2 self-center sm:self-auto">
                <button
                  onClick={() => setAiPromptModalOpen(true)}
                  className="p-3 rounded-full bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
                  aria-label="Modificar com IA"
                >
                  <SparklesIcon className="h-5 w-5 text-purple-500 dark:text-purple-400" />
                </button>
                <button
                  onClick={() => setBulkDeleteModalOpen(true)}
                  className="p-3 rounded-full bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
                  aria-label="Gerenciar dados"
                >
                  <Cog6ToothIcon className="h-5 w-5" />
                </button>
                <button
                  onClick={handleLogout}
                  className="p-3 rounded-full bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
                  aria-label="Sair"
                >
                  <LogoutIcon />
                </button>
            </div>
        )}
      </header>

      <main>
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
          <MonthSelector 
            currentDate={currentDate}
            onPrevMonth={handlePrevMonth}
            onNextMonth={handleNextMonth}
            onSelectMonth={() => setMonthPickerModalOpen(true)}
          />
          <div className="flex items-center gap-2 sm:gap-4 flex-wrap justify-center sm:justify-end">
             <button onClick={() => {
                const defaultCategory = incomeCategories.find(c => c.name === 'Salário') || incomeCategories[0];
                setRecurringIncomeCategory(defaultCategory?.id || '');
                setRecurringIncomeModalOpen(true);
              }} className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-semibold hover:text-emerald-600 dark:hover:text-emerald-200 transition-colors group" aria-label="Adicionar renda recorrente">
                <div className="flex items-center justify-center h-10 w-10 rounded-full bg-emerald-100 dark:bg-emerald-900/50 group-hover:bg-emerald-200 dark:group-hover:bg-emerald-800 transition-colors">
                  <ArrowUpCircleIcon className="h-6 w-6" />
                </div>
                <span>Renda Recorrente</span>
              </button>

              <button onClick={() => {
                const defaultCategory = expenseCategories.find(c => c.name === 'Dívidas') || expenseCategories[0];
                setRecurringExpenseCategory(defaultCategory?.id || '');
                setRecurringExpenseModalOpen(true);
              }} className="flex items-center gap-2 text-rose-700 dark:text-rose-300 font-semibold hover:text-rose-600 dark:hover:text-rose-200 transition-colors group" aria-label="Adicionar parcelas recorrentes">
                 <div className="flex items-center justify-center h-10 w-10 rounded-full bg-rose-100 dark:bg-rose-900/50 group-hover:bg-rose-200 dark:group-hover:bg-rose-800 transition-colors">
                  <ArrowDownCircleIcon className="h-6 w-6" />
                 </div>
                <span>Parcelas</span>
              </button>
              
               <button
                onClick={() => setInvestmentModalOpen(true)}
                className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300 font-semibold hover:text-indigo-600 dark:hover:text-indigo-200 transition-colors group"
                aria-label="Adicionar novo investimento"
              >
                 <div className="flex items-center justify-center h-10 w-10 rounded-full bg-indigo-100 dark:bg-indigo-900/50 group-hover:bg-indigo-200 dark:group-hover:bg-indigo-800 transition-colors">
                  <ArrowTrendingUpIcon className="h-6 w-6" />
                 </div>
                <span>Renda Variável</span>
              </button>

              <button
                onClick={() => setFixedIncomeSimulatorModalOpen(true)}
                className="flex items-center gap-2 text-teal-700 dark:text-teal-300 font-semibold hover:text-teal-600 dark:hover:text-teal-200 transition-colors group"
                aria-label="Simular Renda Fixa"
              >
                <div className="flex items-center justify-center h-10 w-10 rounded-full bg-teal-100 dark:bg-teal-900/50 group-hover:bg-teal-200 dark:group-hover:bg-teal-800 transition-colors">
                    <ScaleIcon className="h-6 w-6" />
                </div>
                <span>Renda Fixa</span>
              </button>
              
               <button
                onClick={() => setFinancialGoalsModalOpen(true)}
                className="flex items-center gap-2 text-amber-700 dark:text-amber-300 font-semibold hover:text-amber-600 dark:hover:text-amber-200 transition-colors group"
                aria-label="Metas Financeiras"
              >
                <div className="flex items-center justify-center h-10 w-10 rounded-full bg-amber-100 dark:bg-amber-900/50 group-hover:bg-amber-200 dark:group-hover:bg-amber-800 transition-colors">
                    <TrophyIcon className="h-6 w-6" />
                </div>
                <span>Metas</span>
              </button>

              <button
                onClick={() => setPurchaseModalState({ isOpen: true, initialDate: new Date() })}
                className="flex items-center gap-2 text-blue-700 dark:text-blue-300 font-semibold hover:text-blue-600 dark:hover:text-blue-200 transition-colors group"
                aria-label="Adicionar nova compra"
              >
                 <div className="flex items-center justify-center h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-900/50 group-hover:bg-blue-200 dark:group-hover:bg-blue-800 transition-colors">
                  <ShoppingCartIcon className="h-6 w-6" />
                 </div>
                <span>Compra</span>
              </button>
              
              <button
                onClick={() => setCategoryModalState(true)}
                className="flex items-center gap-2 text-sky-700 dark:text-sky-300 font-semibold hover:text-sky-600 dark:hover:text-sky-200 transition-colors group"
                aria-label="Adicionar nova categoria"
              >
                <div className="flex items-center justify-center h-10 w-10 rounded-full bg-sky-100 dark:bg-sky-900/50 group-hover:bg-sky-200 dark:group-hover:bg-sky-800 transition-colors">
                  <PlusIcon className="h-6 w-6" />
                </div>
                <span>Categoria</span>
              </button>

              <div className="h-8 w-px bg-slate-300 dark:bg-slate-600 hidden sm:block"></div>

              <div className="flex items-center p-1 bg-slate-200 dark:bg-slate-700 rounded-full">
                  <button onClick={() => setViewMode('card')} className={`p-2 rounded-full transition-colors ${viewMode === 'card' ? 'bg-white dark:bg-slate-800 shadow text-sky-600' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}`} aria-label="Visualização em Cards">
                      <ViewGridIcon className="h-5 w-5" />
                  </button>
                  <button onClick={() => setViewMode('calendar')} className={`p-2 rounded-full transition-colors ${viewMode === 'calendar' ? 'bg-white dark:bg-slate-800 shadow text-sky-600' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}`} aria-label="Visualização em Calendário">
                      <CalendarIcon />
                  </button>
                  <button onClick={() => setViewMode('list')} className={`p-2 rounded-full transition-colors ${viewMode === 'list' ? 'bg-white dark:bg-slate-800 shadow text-sky-600' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}`} aria-label="Visualização em Lista">
                      <Bars3Icon className="h-5 w-5" />
                  </button>
              </div>
          </div>
        </div>
        
        {viewMode === 'card' && (
          <CalendarGrid 
              entries={currentMonthEntries} 
              categories={categories}
              onAddEntry={handleOpenEntryModal}
              onDeleteEntry={handleDeleteEntry}
              daysInMonth={daysInMonth}
          />
        )}
        {viewMode === 'calendar' && (
          <CompactCalendarView 
            entries={currentMonthEntries}
            onDayClick={handleOpenDayDetailModal}
            daysInMonth={daysInMonth}
            firstDayOfMonth={firstDayOfMonth}
          />
        )}
        {viewMode === 'list' && (
          <TransactionListView 
            entries={entries}
            categories={categories}
            onDeleteEntry={handleDeleteEntry}
          />
        )}


        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-4 sm:p-6 mt-8">
           <h2 
             onClick={() => setIsChartVisible(!isChartVisible)}
             className="text-xl sm:text-2xl font-bold mb-4 text-slate-900 dark:text-white flex justify-between items-center cursor-pointer select-none"
             aria-expanded={isChartVisible}
           >
            <div className="flex items-center gap-4 flex-wrap">
                 <span>
                  {'Performance de '}
                  <button
                      onClick={(e) => {
                          e.stopPropagation(); 
                          handleToggleChartView();
                      }}
                      className="text-sky-600 dark:text-sky-400 capitalize hover:underline focus:outline-none focus:ring-2 focus:ring-sky-500 rounded-md px-1 -mx-1"
                      aria-label="Alternar visualização mensal/anual"
                  >
                      {chartViewMode === 'monthly'
                          ? currentDate.toLocaleString('pt-BR', { month: 'long', year: 'numeric' })
                          : annualChartTitle
                      }
                  </button>
                 </span>
                 <div className="flex items-center gap-2 p-1 bg-slate-200 dark:bg-slate-700 rounded-full">
                    <button
                        onClick={(e) => { e.stopPropagation(); setChartDisplayMode('balance'); }}
                        className={`flex items-center gap-2 text-sm font-semibold py-1 px-3 rounded-full transition-colors ${chartDisplayMode === 'balance' ? 'bg-white dark:bg-slate-800 shadow text-slate-700 dark:text-slate-100' : 'text-slate-600 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-600/50'}`}
                        aria-label="Ver Balanço Geral"
                    >
                        <BanknotesIcon className="h-5 w-5" />
                        <span>Balanço</span>
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); setChartDisplayMode('investment'); }}
                        className={`flex items-center gap-2 text-sm font-semibold py-1 px-3 rounded-full transition-colors ${chartDisplayMode === 'investment' ? 'bg-white dark:bg-slate-800 shadow text-slate-700 dark:text-slate-100' : 'text-slate-600 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-600/50'}`}
                        aria-label="Ver Renda Variável"
                    >
                        <ChartBarSquareIcon className="h-5 w-5" />
                        <span>Renda Variável</span>
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); setChartDisplayMode('distribution'); }}
                        className={`flex items-center gap-2 text-sm font-semibold py-1 px-3 rounded-full transition-colors ${chartDisplayMode === 'distribution' ? 'bg-white dark:bg-slate-800 shadow text-slate-700 dark:text-slate-100' : 'text-slate-600 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-600/50'}`}
                        aria-label="Ver Divisão Detalhada"
                    >
                        <ChartPieIcon className="h-5 w-5" />
                        <span>Divisão</span>
                    </button>
                 </div>
            </div>
             <ChevronDownIcon className={`w-6 h-6 text-slate-500 transition-transform transform ${isChartVisible ? '' : 'rotate-180'}`} />
           </h2>
           
           {isChartVisible && (
            <>
              {chartDisplayMode === 'balance' && (
                <>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-left mb-6">
                      <div className="p-4 bg-emerald-50 dark:bg-emerald-900/50 rounded-lg flex items-center gap-4">
                          <div className="bg-emerald-100 dark:bg-emerald-800 p-3 rounded-full">
                              <ArrowUpCircleIcon className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                          </div>
                          <div>
                              <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">Entradas (Fluxo)</p>
                              <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">R$ {totalEntradas.toFixed(2)}</p>
                          </div>
                      </div>
                      <div className="p-4 bg-rose-50 dark:bg-rose-900/50 rounded-lg flex items-center gap-4">
                          <div className="bg-rose-100 dark:bg-rose-800 p-3 rounded-full">
                              <ArrowDownCircleIcon className="h-6 w-6 text-rose-600 dark:text-rose-400" />
                          </div>
                          <div>
                              <p className="text-sm text-rose-600 dark:text-rose-400 font-medium">Saídas (Fluxo)</p>
                              <p className="text-2xl font-bold text-rose-700 dark:text-rose-300">R$ {Math.abs(totalSaidas).toFixed(2)}</p>
                          </div>
                      </div>
                       <div className="p-4 bg-indigo-50 dark:bg-indigo-900/50 rounded-lg flex items-center gap-4">
                          <div className="bg-indigo-100 dark:bg-indigo-800 p-3 rounded-full">
                             <ArrowTrendingUpIcon className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                          </div>
                          <div>
                              <p className="text-sm text-indigo-600 dark:text-indigo-400 font-medium">Investimentos</p>
                              <p className="text-2xl font-bold text-indigo-700 dark:text-indigo-300">R$ {portfolioCurrentValue.toFixed(2)}</p>
                          </div>
                      </div>
                      <div className={`p-4 rounded-lg flex items-center gap-4 ${saldoFinal >= 0 ? 'bg-sky-50 dark:bg-sky-900/50' : 'bg-amber-50 dark:bg-amber-900/50'}`}>
                          <div className={`p-3 rounded-full ${saldoFinal >= 0 ? 'bg-sky-100 dark:bg-sky-800' : 'bg-amber-100 dark:bg-amber-800'}`}>
                              <span className={`text-2xl font-bold ${saldoFinal >= 0 ? 'text-sky-600 dark:text-sky-400' : 'text-amber-600 dark:text-amber-400'}`}>=</span>
                          </div>
                          <div>
                              <p className={`text-sm font-medium ${saldoFinal >= 0 ? 'text-sky-600 dark:text-sky-400' : 'text-amber-600 dark:text-amber-400'}`}>Saldo Total</p>
                              <p className={`text-2xl font-bold ${saldoFinal >= 0 ? 'text-sky-700 dark:text-sky-300' : 'text-amber-700 dark:text-amber-300'}`}>R$ {saldoFinal.toFixed(2)}</p>
                          </div>
                      </div>
                  </div>
                  <div className="w-full h-[400px]">
                    <FinancialChart 
                      data={chartViewMode === 'monthly' ? chartData : annualChartData}
                      xAxisDataKey="x"
                      xAxisInterval={chartViewMode === 'monthly' ? 4 : undefined}
                      xAxisTickFormatter={
                        chartViewMode === 'monthly' 
                        ? (tick) => typeof tick === 'string' ? tick.replace('Dia ', '') : tick 
                        : undefined
                      }
                    />
                  </div>
                </>
              )}
              {chartDisplayMode === 'investment' && (
                 <>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-left mb-6">
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/50 rounded-lg flex items-center gap-4">
                        <div className="bg-blue-100 dark:bg-blue-800 p-3 rounded-full">
                            <BanknotesIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                            <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">Total Investido</p>
                            <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">R$ {totalInvestido.toFixed(2)}</p>
                        </div>
                    </div>
                    <div className="p-4 bg-indigo-50 dark:bg-indigo-900/50 rounded-lg flex items-center gap-4">
                        <div className="bg-indigo-100 dark:bg-indigo-800 p-3 rounded-full">
                           <ArrowTrendingUpIcon className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <div>
                            <p className="text-sm text-indigo-600 dark:text-indigo-400 font-medium">Valor Atual</p>
                            <p className="text-2xl font-bold text-indigo-700 dark:text-indigo-300">R$ {portfolioCurrentValue.toFixed(2)}</p>
                        </div>
                    </div>
                     <div className={`p-4 rounded-lg flex items-center gap-4 ${lucroPrejuizo >= 0 ? 'bg-emerald-50 dark:bg-emerald-900/50' : 'bg-rose-50 dark:bg-rose-900/50'}`}>
                         <div className={`p-3 rounded-full ${lucroPrejuizo >= 0 ? 'bg-emerald-100 dark:bg-emerald-800' : 'bg-rose-100 dark:bg-rose-800'}`}>
                            <ArrowTrendingUpIcon className={`h-6 w-6 ${lucroPrejuizo >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`} style={{ transform: lucroPrejuizo >= 0 ? 'none' : 'scaleY(-1)' }} />
                         </div>
                         <div>
                             <p className={`text-sm font-medium ${lucroPrejuizo >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>Lucro/Prejuízo</p>
                             <p className={`text-2xl font-bold ${lucroPrejuizo >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>R$ {lucroPrejuizo.toFixed(2)}</p>
                         </div>
                     </div>
                     <div className={`p-4 rounded-lg flex items-center gap-4 ${variacaoPortfolio >= 0 ? 'bg-emerald-50 dark:bg-emerald-900/50' : 'bg-rose-50 dark:bg-rose-900/50'}`}>
                         <div className={`p-3 rounded-full ${variacaoPortfolio >= 0 ? 'bg-emerald-100 dark:bg-emerald-800' : 'bg-rose-100 dark:bg-rose-800'}`}>
                             <span className={`text-2xl font-bold ${variacaoPortfolio >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>%</span>
                         </div>
                         <div>
                             <p className={`text-sm font-medium ${variacaoPortfolio >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>Variação</p>
                             <p className={`text-2xl font-bold ${variacaoPortfolio >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-amber-300'}`}>{variacaoPortfolio.toFixed(2)}%</p>
                         </div>
                     </div>
                   </div>
                   <InvestmentChart 
                      data={investmentChartData} 
                      assets={investmentChartAssets} 
                      isLoading={isInvestmentChartLoading} 
                    />
                 </>
              )}
              {chartDisplayMode === 'distribution' && (
                <DistributionView
                    data={pieChartData}
                    totalIncome={totalEntradas}
                    totalExpenses={Math.abs(totalSaidas)}
                />
              )}
            </>
           )}
        </div>
      </main>

      <Modal isOpen={entryModalState.isOpen} onClose={handleCloseModals}>
        <form onSubmit={handleAddEntry} className="space-y-6">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Adicionar Lançamento - Dia {entryModalState.day}</h2>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Tipo de Lançamento</label>
            <div className="flex gap-4">
              <button type="button" onClick={() => setNewEntryType(EntryType.ENTRADA)} className={`w-full p-3 rounded-lg text-sm font-semibold transition-all ${newEntryType === EntryType.ENTRADA ? 'bg-emerald-500 text-white shadow' : 'bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600'}`}>Entrada</button>
              <button type="button" onClick={() => setNewEntryType(EntryType.SAIDA)} className={`w-full p-3 rounded-lg text-sm font-semibold transition-all ${newEntryType === EntryType.SAIDA ? 'bg-rose-500 text-white shadow' : 'bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600'}`}>Saída</button>
            </div>
          </div>
          
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Categoria</label>
            <select
                id="category"
                value={newEntryCategory}
                onChange={(e) => setNewEntryCategory(e.target.value)}
                required
                className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
            >
                {availableCategories.length === 0 ? (
                    <option disabled>Nenhuma categoria de {newEntryType === EntryType.ENTRADA ? 'entrada' : 'saída'} disponível</option>
                ) : (
                    availableCategories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))
                )}
            </select>
          </div>

          <div>
            <label htmlFor="amount" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Valor (R$)</label>
            <input
                type="number"
                id="amount"
                value={newEntryAmount}
                onChange={(e) => setNewEntryAmount(e.target.value)}
                min="0.01"
                step="0.01"
                required
                placeholder="Ex: 50.00"
                className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
            />
          </div>
          
          {newEntryType === EntryType.SAIDA && (
             <div className="text-center pt-2">
                 <button
                    type="button"
                    onClick={handleOpenPurchaseModalFromEntry}
                    className="w-full py-2 px-4 rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-800 font-semibold transition-colors flex items-center justify-center gap-2"
                >
                    <ShoppingCartIcon className="h-5 w-5"/>
                    Buscar Produto para Compra
                 </button>
             </div>
          )}

          <div className="flex justify-end gap-4 pt-4">
            <button type="button" onClick={handleCloseModals} className="py-2 px-4 rounded-lg bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 font-semibold transition-colors">Cancelar</button>
            <button type="submit" className="py-2 px-4 rounded-lg bg-sky-600 text-white hover:bg-sky-700 font-semibold transition-colors shadow">Adicionar</button>
          </div>
        </form>
      </Modal>

       <Modal isOpen={categoryModalState} onClose={handleCloseModals}>
        <form onSubmit={handleAddCategory} className="space-y-6">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Adicionar Nova Categoria</h2>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Tipo de Categoria</label>
            <div className="flex gap-4">
              <button type="button" onClick={() => setNewCategoryType(EntryType.ENTRADA)} className={`w-full p-3 rounded-lg text-sm font-semibold transition-all ${newCategoryType === EntryType.ENTRADA ? 'bg-emerald-500 text-white shadow' : 'bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600'}`}>Entrada</button>
              <button type="button" onClick={() => setNewCategoryType(EntryType.SAIDA)} className={`w-full p-3 rounded-lg text-sm font-semibold transition-all ${newCategoryType === EntryType.SAIDA ? 'bg-rose-500 text-white shadow' : 'bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600'}`}>Saída</button>
            </div>
          </div>
          
          <div>
            <label htmlFor="category-name" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Nome da Categoria</label>
            <input
                type="text"
                id="category-name"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                required
                placeholder="Ex: Investimentos"
                className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Ícone</label>
            <div className="grid grid-cols-5 gap-2">
                {AVAILABLE_ICONS.map(iconName => (
                    <button
                        key={iconName}
                        type="button"
                        onClick={() => setNewCategoryIcon(iconName)}
                        className={`flex justify-center items-center p-3 rounded-lg transition-all ${newCategoryIcon === iconName ? 'bg-sky-500 text-white ring-2 ring-offset-2 ring-offset-slate-800 ring-sky-500' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600'}`}
                        aria-label={`Selecionar ícone ${iconName}`}
                    >
                        <Icon name={iconName} className="w-6 h-6" />
                    </button>
                ))}
            </div>
          </div>

          <div className="flex justify-end gap-4 pt-4">
            <button type="button" onClick={handleCloseModals} className="py-2 px-4 rounded-lg bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 font-semibold transition-colors">Cancelar</button>
            <button type="submit" className="py-2 px-4 rounded-lg bg-sky-600 text-white hover:bg-sky-700 font-semibold transition-colors shadow">Criar Categoria</button>
          </div>
        </form>
      </Modal>

      {/* Recurring Income Modal */}
      <Modal isOpen={recurringIncomeModalOpen} onClose={handleCloseModals}>
        <form onSubmit={(e) => { e.preventDefault(); handleAddRecurringIncome(); }} className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Adicionar Renda Recorrente</h2>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Frequência</label>
            <div className="flex gap-4">
              <button type="button" onClick={() => setRecurringIncomeFrequency('monthly')} className={`w-full p-3 rounded-lg text-sm font-semibold transition-all ${recurringIncomeFrequency === 'monthly' ? 'bg-emerald-500 text-white shadow' : 'bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600'}`}>Mensal</button>
              <button type="button" onClick={() => setRecurringIncomeFrequency('weekly')} className={`w-full p-3 rounded-lg text-sm font-semibold transition-all ${recurringIncomeFrequency === 'weekly' ? 'bg-emerald-500 text-white shadow' : 'bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600'}`}>Semanal</button>
            </div>
          </div>
          
          <div>
            <label htmlFor="rec-income-amount" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Valor (R$)</label>
            <input type="number" id="rec-income-amount" value={recurringIncomeAmount} onChange={e => setRecurringIncomeAmount(e.target.value)} required min="0.01" step="0.01" placeholder="2500.00" className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm"/>
          </div>

          <div>
            <label htmlFor="rec-income-category" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Categoria</label>
            <select id="rec-income-category" value={recurringIncomeCategory} onChange={e => setRecurringIncomeCategory(e.target.value)} required className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm">
                {incomeCategories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
            </select>
          </div>

          {recurringIncomeFrequency === 'monthly' ? (
              <div>
                <label htmlFor="rec-income-day" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Dia do Pagamento</label>
                <input type="number" id="rec-income-day" value={recurringIncomeDay} onChange={e => setRecurringIncomeDay(e.target.value)} required min="1" max="31" className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm"/>
              </div>
          ) : (
              <div>
                <label htmlFor="rec-income-weekday" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Dia da Semana</label>
                <select id="rec-income-weekday" value={recurringIncomeWeekday} onChange={e => setRecurringIncomeWeekday(Number(e.target.value))} required className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm">
                    {WEEKDAYS.map(day => <option key={day.value} value={day.value}>{day.label}</option>)}
                </select>
              </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Mês/Ano de Início</label>
                <div className="flex gap-2">
                    <select value={recurringIncomeStartMonth} onChange={e => setRecurringIncomeStartMonth(Number(e.target.value))} className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm">
                        {MONTHS.map((m, i) => <option key={i} value={i}>{m}</option>)}
                    </select>
                    <select value={recurringIncomeStartYear} onChange={e => setRecurringIncomeStartYear(Number(e.target.value))} className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm">
                        {Array.from({length: 10}, (_, i) => new Date().getFullYear() - 5 + i).map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                </div>
              </div>
              <div>
                <label htmlFor="rec-income-duration" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Duração (meses)</label>
                <input type="number" id="rec-income-duration" value={recurringIncomeDuration} onChange={e => setRecurringIncomeDuration(e.target.value)} required min="1" placeholder="12" className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm"/>
              </div>
          </div>
          
          <div className="flex justify-end gap-4 pt-4">
            <button type="button" onClick={handleCloseModals} className="py-2 px-4 rounded-lg bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 font-semibold transition-colors">Cancelar</button>
            <button type="submit" className="py-2 px-4 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 font-semibold transition-colors shadow">Adicionar Renda</button>
          </div>
        </form>
      </Modal>

      {/* Recurring Expense Modal */}
      <Modal isOpen={recurringExpenseModalOpen} onClose={handleCloseModals}>
        <form onSubmit={(e) => { e.preventDefault(); handleAddRecurringExpense(); }} className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Adicionar Parcelas</h2>
            
            <div>
                <label htmlFor="rec-exp-amount" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Valor Total (R$)</label>
                <input type="number" id="rec-exp-amount" value={recurringExpenseTotalAmount} onChange={e => setRecurringExpenseTotalAmount(e.target.value)} required min="0.01" step="0.01" placeholder="1200.00" className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm"/>
            </div>

            <div>
                <label htmlFor="rec-exp-installments" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Nº de Parcelas</label>
                <input type="number" id="rec-exp-installments" value={recurringExpenseInstallments} onChange={e => setRecurringExpenseInstallments(e.target.value)} required min="1" placeholder="12" className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm"/>
            </div>
            
            {parseInt(recurringExpenseInstallments, 10) > 1 && (
                <div className="p-3 bg-slate-100 dark:bg-slate-700 rounded-md text-center">
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                        {recurringExpenseInstallments}x de <span className="font-bold text-slate-800 dark:text-slate-100">R$ {recurringExpenseInstallmentValue}</span>
                    </p>
                </div>
            )}

            <div>
                <label htmlFor="rec-exp-category" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Categoria</label>
                <select id="rec-exp-category" value={recurringExpenseCategory} onChange={e => setRecurringExpenseCategory(e.target.value)} required className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm">
                    {expenseCategories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                </select>
            </div>
            
            <div>
                <label htmlFor="rec-exp-day" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Dia de Vencimento</label>
                <input type="number" id="rec-exp-day" value={recurringExpenseDay} onChange={e => setRecurringExpenseDay(e.target.value)} required min="1" max="31" placeholder="10" className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm"/>
            </div>
            
            <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Mês/Ano de Início</label>
                <div className="flex gap-2">
                    <select value={recurringExpenseStartMonth} onChange={e => setRecurringExpenseStartMonth(Number(e.target.value))} className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm">
                        {MONTHS.map((m, i) => <option key={i} value={i}>{m}</option>)}
                    </select>
                    <select value={recurringExpenseStartYear} onChange={e => setRecurringExpenseStartYear(Number(e.target.value))} className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm">
                        {Array.from({length: 10}, (_, i) => new Date().getFullYear() - 5 + i).map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                </div>
            </div>
            
            <div className="flex justify-end gap-4 pt-4">
                <button type="button" onClick={handleCloseModals} className="py-2 px-4 rounded-lg bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 font-semibold transition-colors">Cancelar</button>
                <button type="submit" className="py-2 px-4 rounded-lg bg-rose-600 text-white hover:bg-rose-700 font-semibold transition-colors shadow">Adicionar Parcelas</button>
            </div>
        </form>
      </Modal>

      {selectedDayData && (
        <Modal isOpen={dayDetailModalState.isOpen} onClose={handleCloseModals}>
            <DayCard 
                day={selectedDayData.day}
                entries={selectedDayData.entries}
                categories={categories}
                onAddEntry={() => handleOpenEntryModalFromDayDetail(selectedDayData.day)}
                onDeleteEntry={handleDeleteEntry}
                isModalVersion={true}
            />
        </Modal>
      )}

      <MonthPickerModal
        isOpen={monthPickerModalOpen}
        onClose={handleCloseModals}
        onSelectMonth={handleSelectMonth}
        currentYear={currentDate.getFullYear()}
      />

      <PurchaseModal 
        isOpen={purchaseModalState.isOpen}
        onClose={handleCloseModals}
        expenseCategories={expenseCategories}
        onAddPurchase={({ name, totalAmount, installments, categoryId, startDate }) => {
            const category = categories.find(c => c.id === categoryId);
            if(category) {
              handleAddInstallmentPurchase(name, totalAmount, installments, category, startDate);
            }
        }}
        initialDate={purchaseModalState.initialDate}
      />
      
      <AddInvestmentModal 
        isOpen={investmentModalOpen}
        onClose={handleCloseModals}
        onAddInvestment={handleAddInvestment}
        portfolioAssets={portfolioAssets}
        onOpenPortfolioManager={handleOpenPortfolioFromInvestmentModal}
      />
      
      <AddPortfolioAssetModal 
        isOpen={addPortfolioAssetModalOpen}
        onClose={handleCloseModals}
        onAddAsset={handleAddPortfolioAsset}
        existingAssets={portfolioAssets}
      />

      <Modal isOpen={bulkDeleteModalOpen} onClose={handleCloseModals}>
        <div className="text-center space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Gerenciar Dados</h2>
            <p className="text-slate-600 dark:text-slate-400">Aqui você pode gerenciar seus dados recorrentes ou limpar todos os seus registros.</p>
            
            <div className="space-y-3 pt-2 max-h-60 overflow-y-auto">
                {recurringEntryGroups.length > 0 ? recurringEntryGroups.map(group => (
                    <div key={group.id} className="flex justify-between items-center bg-slate-100 dark:bg-slate-700/50 p-3 rounded-lg">
                        <div className="text-left">
                            <p className="font-semibold text-slate-800 dark:text-slate-200">{group.description}</p>
                            <p className="text-sm text-slate-500 dark:text-slate-400">{group.count}x de R$ {(group.totalAmount / group.count).toFixed(2)}</p>
                        </div>
                        <button onClick={() => handleDeleteRecurringStream(group.id)} className="p-2 text-slate-500 hover:text-rose-500 rounded-full hover:bg-rose-100 dark:hover:bg-rose-900/50">
                            <TrashIcon className="w-5 h-5" />
                        </button>
                    </div>
                )) : <p className="text-sm text-slate-400">Nenhum lançamento recorrente.</p>}
            </div>

            <div className="border-t border-slate-200 dark:border-slate-700 pt-4">
                 <button
                    onClick={() => {
                        if (window.confirm("ATENÇÃO: Isso apagará TODOS os seus lançamentos, investimentos e metas. Esta ação é irreversível. Deseja continuar?")) {
                            handleDeleteAllEntries();
                        }
                    }}
                    className="w-full py-2 px-4 rounded-lg bg-rose-600 text-white font-semibold shadow hover:bg-rose-700 flex items-center justify-center gap-2"
                >
                    <TrashIcon className="w-5 h-5"/>
                    Apagar Todos os Dados
                </button>
            </div>

            <div className="flex justify-end gap-4 pt-2">
                <button type="button" onClick={handleCloseModals} className="py-2 px-4 rounded-lg bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 font-semibold">Fechar</button>
            </div>
        </div>
      </Modal>

      <AiPromptModal 
        isOpen={aiPromptModalOpen}
        onClose={handleCloseModals}
        onSubmit={handleAiPromptSubmit}
      />

      <FixedIncomeSimulatorModal 
        isOpen={fixedIncomeSimulatorModalOpen}
        onClose={handleCloseModals}
      />
      
      <FinancialGoalsModal
        isOpen={financialGoalsModalOpen}
        onClose={handleCloseModals}
        goals={financialGoals}
        onAddGoal={handleAddGoal}
        onDeleteGoal={handleDeleteGoal}
        onAnalyzeGoal={handleAnalyzeGoal}
        analysisResults={goalAnalysisResults}
        analysisLoading={isGoalAnalysisLoading}
      />
    </div>
  );
};

const App: React.FC = () => {
    const { user, localProfile, loading, handleLogin, handleSignup, handleGoogleLogin, handleLocalProfileSelect } = useAuth();
    
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-900">
                <Spinner size="lg" />
            </div>
        );
    }

    if (!user && !localProfile) {
        return (
            <AuthScreen 
                onLogin={handleLogin}
                onSignup={handleSignup}
                onGoogleLogin={handleGoogleLogin}
                onLocalLogin={handleLocalProfileSelect}
            />
        );
    }

    return (
        <UIProvider>
            <MainLayout />
        </UIProvider>
    );
};

export default App;