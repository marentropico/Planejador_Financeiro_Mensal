import React, { useState, useEffect, useMemo } from 'react';
import Modal from './Modal';
import { PortfolioAsset } from '../types';
import { getHistoricalPriceOnDateCC } from '../services/cryptoService';
import { Spinner } from './Spinner';
import { ArrowsRightLeftIcon } from './icons/ArrowsRightLeftIcon';
import { PlusIcon } from './icons/PlusIcon';

const MONTH_NAMES_SHORT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

interface AddInvestmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddInvestment: (data: {
    assetId: string;
    assetName: string;
    assetSymbol: string;
    quantity: number;
    cost: number;
    date: Date;
  }) => void;
  portfolioAssets: PortfolioAsset[];
  onOpenPortfolioManager: () => void;
}

const AddInvestmentModal: React.FC<AddInvestmentModalProps> = ({ isOpen, onClose, onAddInvestment, portfolioAssets, onOpenPortfolioManager }) => {
  const [selectedAssetId, setSelectedAssetId] = useState('');
  const [step, setStep] = useState<'select' | 'details' | 'info'>('select');
  
  const [quantity, setQuantity] = useState('');
  const [cost, setCost] = useState('');
  const [pricePerCoin, setPricePerCoin] = useState('');
  const [purchaseDate, setPurchaseDate] = useState(new Date());

  const [isPriceLoading, setIsPriceLoading] = useState(false);
  const [lastEditedField, setLastEditedField] = useState<'price' | 'cost' | null>(null);
  
  const selectedAsset = useMemo(() => portfolioAssets.find(a => a.id === selectedAssetId), [selectedAssetId, portfolioAssets]);
  const today = useMemo(() => new Date(), []);
  
  const yearOptions = useMemo(() => {
    const current = new Date().getFullYear();
    return Array.from({ length: 15 }, (_, i) => current - i);
  }, []);
  
  const daysInSelectedMonth = useMemo(() => new Date(purchaseDate.getFullYear(), purchaseDate.getMonth() + 1, 0).getDate(), [purchaseDate]);

  const resetState = () => {
    setSelectedAssetId(portfolioAssets.length > 0 ? portfolioAssets[0].id : '');
    setStep(portfolioAssets.length > 0 ? 'select' : 'info');
    setQuantity('');
    setCost('');
    setPricePerCoin('');
    setPurchaseDate(new Date());
    setIsPriceLoading(false);
    setLastEditedField(null);
  }

  useEffect(() => {
    if (isOpen) {
      resetState();
    }
  }, [isOpen, portfolioAssets]);

  useEffect(() => {
    if (!isOpen || !selectedAsset || step !== 'details') return;

    const handler = setTimeout(async () => {
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const purchaseDay = new Date(purchaseDate); purchaseDay.setHours(0, 0, 0, 0);
      
      if (purchaseDay >= today) {
        setPricePerCoin(''); // User must input price for today
        return;
      }
      
      setIsPriceLoading(true);
      try {
        const historicalPrice = await getHistoricalPriceOnDateCC(selectedAsset.symbol.toUpperCase(), purchaseDate);
        if (historicalPrice > 0) {
          setPricePerCoin(historicalPrice.toFixed(2));
          setLastEditedField('price');
        } else {
           setPricePerCoin('');
        }
      } catch (error) {
        console.error("Failed to fetch historical price:", error);
      } finally {
        setIsPriceLoading(false);
      }
    }, 500); // 500ms debounce

    return () => clearTimeout(handler);
  }, [selectedAsset, purchaseDate, isOpen, step]);


  // Calculation effects
  useEffect(() => {
    if (lastEditedField !== 'price' || isPriceLoading) return;
    const qty = parseFloat(quantity);
    const price = parseFloat(pricePerCoin);
    if (!isNaN(qty) && qty > 0 && !isNaN(price) && price >= 0) {
      setCost((qty * price).toFixed(2));
    }
  }, [quantity, pricePerCoin, lastEditedField, isPriceLoading]);

  useEffect(() => {
    if (lastEditedField !== 'cost' || isPriceLoading) return;
    const qty = parseFloat(quantity);
    const totalCost = parseFloat(cost);
    if (!isNaN(qty) && qty > 0 && !isNaN(totalCost) && totalCost >= 0) {
      setPricePerCoin((totalCost / qty).toFixed(8));
    }
  }, [quantity, cost, lastEditedField, isPriceLoading]);

  const handleDateChange = (part: 'day' | 'month' | 'year', value: number) => {
    const mutableDate = new Date(purchaseDate);
    if (part === 'day') mutableDate.setDate(value);
    if (part === 'month') mutableDate.setMonth(value);
    if (part === 'year') mutableDate.setFullYear(value);
    
    if (part === 'month' && mutableDate.getMonth() !== value) mutableDate.setDate(0);

    setPurchaseDate(mutableDate > today ? today : mutableDate);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const quantityNum = parseFloat(quantity);
    const costNum = parseFloat(cost);

    if (!selectedAsset || isNaN(quantityNum) || quantityNum <= 0 || isNaN(costNum) || costNum <= 0) {
      alert('Por favor, preencha todos os campos obrigatórios corretamente.');
      return;
    }

    onAddInvestment({
      assetId: selectedAsset.id,
      assetName: selectedAsset.name,
      assetSymbol: selectedAsset.symbol,
      quantity: quantityNum,
      cost: costNum,
      date: purchaseDate,
    });
  };

  if (step === 'info' || portfolioAssets.length === 0) {
      return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <div className="text-center space-y-4">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Nenhum Ativo no Portfólio</h2>
                <p className="text-slate-600 dark:text-slate-400">
                    Adicione uma criptomoeda ao seu portfólio para poder registrar uma compra.
                </p>
                <div className="flex flex-col gap-3 pt-4">
                    <button
                        type="button"
                        onClick={onOpenPortfolioManager}
                        className="w-full py-2 px-4 rounded-lg bg-sky-600 text-white hover:bg-sky-700 font-semibold transition-colors shadow flex items-center justify-center gap-2"
                    >
                        <PlusIcon className="h-5 w-5"/>
                        Adicionar Cripto ao Portfólio
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-full py-2 px-4 rounded-lg bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 font-semibold"
                    >
                        Fechar
                    </button>
                </div>
            </div>
        </Modal>
      );
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Adicionar Investimento</h2>
        
        {step === 'select' && (
          <div className="space-y-4">
            <div>
              <label htmlFor="asset-select" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Selecione um ativo do seu portfólio</label>
              <select id="asset-select" value={selectedAssetId} onChange={e => setSelectedAssetId(e.target.value)} className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm">
                {portfolioAssets.map(asset => (
                  <option key={asset.id} value={asset.id}>{asset.name} ({asset.symbol.toUpperCase()})</option>
                ))}
              </select>
            </div>
             <div className="flex flex-col gap-2 pt-2">
                 <button type="button" onClick={() => setStep('details')} disabled={!selectedAssetId} className="w-full py-2 px-4 rounded-lg bg-indigo-600 text-white font-semibold shadow hover:bg-indigo-700 disabled:bg-indigo-400">Próximo</button>
                 <button type="button" onClick={onOpenPortfolioManager} className="w-full py-2 px-4 text-sm rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-600 font-semibold flex items-center justify-center gap-2">
                    <PlusIcon className="h-4 w-4" />
                    Adicionar Novo Ativo
                 </button>
            </div>
          </div>
        )}

        {step === 'details' && selectedAsset && (
          <>
            <div className="p-3 bg-slate-100 dark:bg-slate-700 rounded-lg">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Ativo Selecionado</p>
                <div className="flex justify-between items-center">
                    <p className="text-lg font-bold text-slate-900 dark:text-white">{selectedAsset.name} ({selectedAsset.symbol.toUpperCase()})</p>
                    <button type="button" onClick={() => setStep('select')} className="text-sm text-sky-600 hover:underline">Alterar</button>
                </div>
            </div>

            <div>
                <label htmlFor="quantity" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Quantidade Comprada</label>
                <input type="number" id="quantity" value={quantity} onChange={e => { setQuantity(e.target.value); setLastEditedField('price'); }} required min="0.00000001" step="any" placeholder="0.05" className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm"/>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2">
                <div className="flex-1 w-full">
                    <label htmlFor="pricePerCoin" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Preço por Moeda (BRL)</label>
                    <input type="number" id="pricePerCoin" value={pricePerCoin} onChange={e => { setPricePerCoin(e.target.value); setLastEditedField('price'); }} min="0.01" step="any" placeholder="Ex: 320000.00" className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm" disabled={isPriceLoading}/>
                </div>
                <div className="pt-6">{isPriceLoading ? <Spinner size="sm" /> : <ArrowsRightLeftIcon className="w-5 h-5 text-slate-400"/>}</div>
                <div className="flex-1 w-full">
                    <label htmlFor="cost" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Custo Total (BRL)</label>
                    <input type="number" id="cost" value={cost} onChange={e => { setCost(e.target.value); setLastEditedField('cost'); }} required min="0.01" step="0.01" placeholder="Ex: 16000.00" className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm" disabled={isPriceLoading}/>
                </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Data da Compra</label>
              <div className="grid grid-cols-3 gap-2">
                <select value={purchaseDate.getDate()} onChange={e => handleDateChange('day', parseInt(e.target.value))} className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm">
                    {Array.from({length: daysInSelectedMonth}, (_, i) => i + 1).map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                <select value={purchaseDate.getMonth()} onChange={e => handleDateChange('month', parseInt(e.target.value))} className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm">
                    {MONTH_NAMES_SHORT.map((m, i) => <option key={i} value={i}>{m}</option>)}
                </select>
                <select value={purchaseDate.getFullYear()} onChange={e => handleDateChange('year', parseInt(e.target.value))} className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm">
                    {yearOptions.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-4 pt-4">
              <button type="button" onClick={onClose} className="py-2 px-4 rounded-lg bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 font-semibold">Cancelar</button>
              <button type="submit" className="py-2 px-4 rounded-lg bg-indigo-600 text-white font-semibold shadow hover:bg-indigo-700 disabled:bg-indigo-400" disabled={isPriceLoading}>Adicionar Investimento</button>
            </div>
          </>
        )}
      </form>
    </Modal>
  );
};

export default AddInvestmentModal;