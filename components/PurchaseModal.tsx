
import React, { useState, useMemo, useEffect } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import Modal from './Modal';
import { Category } from '../types';
import { MagnifyingGlassIcon } from './icons/MagnifyingGlassIcon';
import { Spinner } from './Spinner';
import { TruckIcon } from './icons/TruckIcon';

const MONTH_NAMES_SHORT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

interface PurchaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  expenseCategories: Category[];
  onAddPurchase: (data: {
    name: string;
    totalAmount: number;
    installments: number;
    categoryId: string;
    startDate: Date;
  }) => void;
  initialDate: Date | null;
}

interface PriceEstimate {
  product_name: string;
  average_price: number;
}

interface MercadoLivreItem {
  id: string;
  title: string;
  price: number;
  thumbnail: string;
  permalink: string;
  condition: string;
  free_shipping: boolean;
}

const PurchaseModal: React.FC<PurchaseModalProps> = ({
  isOpen,
  onClose,
  expenseCategories,
  onAddPurchase,
  initialDate,
}) => {
  const [productName, setProductName] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [installments, setInstallments] = useState('1');
  const [categoryId, setCategoryId] = useState('');

  const [purchaseDay, setPurchaseDay] = useState(1);
  const [purchaseMonth, setPurchaseMonth] = useState(new Date().getMonth());
  const [purchaseYear, setPurchaseYear] = useState(new Date().getFullYear());

  const [isSearching, setIsSearching] = useState(false);
  const [priceEstimate, setPriceEstimate] = useState<PriceEstimate | null>(null);
  const [mercadoLivreResults, setMercadoLivreResults] = useState<MercadoLivreItem[]>([]);
  const [searchError, setSearchError] = useState('');

  useEffect(() => {
    if (isOpen) {
      const dateToSet = initialDate || new Date();
      setPurchaseDay(dateToSet.getDate());
      setPurchaseMonth(dateToSet.getMonth());
      setPurchaseYear(dateToSet.getFullYear());

      setProductName('');
      setTotalAmount('');
      setInstallments('1');
      setCategoryId(expenseCategories[0]?.id || '');
      setPriceEstimate(null);
      setMercadoLivreResults([]);
      setSearchError('');
      setIsSearching(false);
    }
  }, [isOpen, initialDate, expenseCategories]);

  const handleSearch = async () => {
    if (!productName.trim()) {
      setSearchError('Por favor, digite o nome de um produto para buscar.');
      return;
    }
    
    setIsSearching(true);
    setSearchError('');
    setPriceEstimate(null);
    setMercadoLivreResults([]);

    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      setSearchError('A chave da API do Google não foi encontrada. Configure a variável de ambiente API_KEY.');
      setIsSearching(false);
      return;
    }

    const geminiPromise = (async () => {
        const ai = new GoogleGenAI({ apiKey });
        const prompt = `Estime o preço médio realista em BRL (Reais) para o produto "${productName}". Baseie-se em dados históricos, não em uma busca em tempo real. Retorne um JSON com o preço médio e o nome do produto verificado.`;
        const schema = {
          type: Type.OBJECT,
          properties: {
            product_name: { type: Type.STRING, description: "O nome do produto verificado." },
            average_price: { type: Type.NUMBER, description: "O preço médio estimado em BRL." },
          },
          required: ["product_name", "average_price"],
        };

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: { responseMimeType: "application/json", responseSchema: schema }
        });
        
        const parsedResult = JSON.parse(response.text.trim());
        if (parsedResult && typeof parsedResult.average_price === 'number' && typeof parsedResult.product_name === 'string') {
            return parsedResult as PriceEstimate;
        } else {
            throw new Error("Formato de resposta da IA inválido.");
        }
    })();

    const mercadoLivrePromise = (async () => {
        const targetUrl = `https://api.mercadolibre.com/sites/MLB/search?q=${encodeURIComponent(productName)}&limit=4`;
        const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(targetUrl)}`;
        
        const response = await fetch(proxyUrl);
        if (!response.ok) throw new Error("Falha na resposta do proxy de CORS.");

        const data = await response.json();
        const mlResponse = JSON.parse(data.contents);
        
        if (mlResponse.error) throw new Error(`A API do Mercado Livre retornou um erro: ${mlResponse.status}`);
        if (!mlResponse.results) throw new Error('Formato de dados do Mercado Livre inesperado.');

        return mlResponse.results.map((item: any): MercadoLivreItem => ({
            id: item.id,
            title: item.title,
            price: item.price,
            thumbnail: item.thumbnail.replace(/^http:/, 'https:'),
            permalink: item.permalink,
            condition: item.condition,
            free_shipping: item.shipping.free_shipping,
        }));
    })();
    
    const [geminiResult, mercadoLivreResult] = await Promise.allSettled([geminiPromise, mercadoLivrePromise]);
    
    const errors: string[] = [];

    if (geminiResult.status === 'fulfilled') {
        setPriceEstimate(geminiResult.value);
    } else {
        console.error('Gemini API Error:', geminiResult.reason);
        errors.push('Não foi possível obter a estimativa de preço.');
    }

    if (mercadoLivreResult.status === 'fulfilled') {
        setMercadoLivreResults(mercadoLivreResult.value);
    } else {
        console.error('Mercado Livre API Error:', mercadoLivreResult.reason);
        errors.push('Não foi possível buscar no Mercado Livre.');
    }

    if(errors.length > 0 && !(geminiResult.status === 'fulfilled' || mercadoLivreResult.status === 'fulfilled')) {
        setSearchError(errors.join(' '));
    }

    setIsSearching(false);
  };

  const applyPrice = (price: number, name: string) => {
    setProductName(name);
    setTotalAmount(price.toString());
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(totalAmount);
    const installmentsNum = parseInt(installments, 10);

    if (!productName.trim() || !categoryId || isNaN(amountNum) || amountNum <= 0 || isNaN(installmentsNum) || installmentsNum <= 0) {
      alert('Por favor, preencha todos os campos corretamente.');
      return;
    }

    onAddPurchase({
      name: productName.trim(),
      totalAmount: amountNum,
      installments: installmentsNum,
      categoryId,
      startDate: new Date(purchaseYear, purchaseMonth, purchaseDay),
    });
  };

  const installmentValue = useMemo(() => {
    const amount = parseFloat(totalAmount);
    const count = parseInt(installments, 10);
    if (!isNaN(amount) && amount > 0 && !isNaN(count) && count > 0) {
      return (amount / count).toFixed(2);
    }
    return '0.00';
  }, [totalAmount, installments]);

  const daysInSelectedMonth = useMemo(() => new Date(purchaseYear, purchaseMonth + 1, 0).getDate(), [purchaseMonth, purchaseYear]);
  
  const yearOptions = useMemo(() => {
      const current = new Date().getFullYear();
      return Array.from({length: 10}, (_, i) => current - 5 + i);
  }, []);

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Adicionar Nova Compra</h2>

        <div>
          <label htmlFor="product-name" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Nome do Produto
          </label>
          <div className="mt-1 flex gap-2">
            <input
              type="text"
              id="product-name"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="Ex: Fone de ouvido sem fio"
              className="flex-grow p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm"
            />
            <button
              type="button"
              onClick={handleSearch}
              disabled={isSearching}
              className="flex-shrink-0 p-3 bg-sky-600 text-white rounded-md hover:bg-sky-700 disabled:bg-sky-400 disabled:cursor-wait flex items-center justify-center"
              aria-label="Buscar preço"
            >
              {isSearching ? <Spinner size="sm"/> : <MagnifyingGlassIcon />}
            </button>
          </div>
        </div>
        
        {isSearching && (
             <div className="flex justify-center items-center gap-2 p-4 bg-slate-100 dark:bg-slate-700 rounded-md">
                <Spinner />
                <span className="text-sm text-slate-600 dark:text-slate-300">Buscando informações...</span>
             </div>
        )}
        {searchError && <p className="text-sm text-center text-amber-600 dark:text-amber-400">{searchError}</p>}
        
        <div className="space-y-4">
            {priceEstimate && (
                <div className="space-y-2 p-3 bg-slate-100 dark:bg-slate-700/50 rounded-md text-left">
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                    Preço médio estimado (IA): <span className="font-semibold text-slate-800 dark:text-slate-100">{priceEstimate.product_name}</span>
                    </p>
                    <div className="flex justify-between items-center">
                        <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                            R$ {priceEstimate.average_price.toFixed(2)}
                        </p>
                        <button
                            type="button"
                            onClick={() => applyPrice(priceEstimate.average_price, priceEstimate.product_name)}
                            className="py-1 px-3 rounded-md bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700"
                        >
                            Usar este valor
                        </button>
                    </div>
                </div>
            )}

            {mercadoLivreResults.length > 0 && (
                <div className="space-y-3">
                    <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">Resultados do Mercado Livre</h3>
                    <div className="space-y-3 max-h-56 overflow-y-auto pr-2 -mr-2 custom-scrollbar">
                        {mercadoLivreResults.map(item => (
                            <div key={item.id} className="flex items-center gap-2 p-2 bg-slate-100 dark:bg-slate-700/50 rounded-lg">
                                <a href={item.permalink} target="_blank" rel="noopener noreferrer" className="flex-shrink-0">
                                    <img src={item.thumbnail} alt={item.title} className="w-14 h-14 sm:w-16 sm:h-16 object-contain rounded-md bg-white p-1" />
                                </a>
                                <div className="flex-grow min-w-0">
                                    <a href={item.permalink} target="_blank" rel="noopener noreferrer" className="hover:underline">
                                        <p className="text-sm text-slate-800 dark:text-slate-200 line-clamp-2 leading-snug">{item.title}</p>
                                    </a>
                                    <div className="flex items-center flex-wrap gap-2 mt-1">
                                      <span className="text-xs text-slate-600 dark:text-slate-300 bg-slate-200 dark:bg-slate-600 px-1.5 py-0.5 rounded-md font-medium">
                                        {item.condition === 'new' ? 'Novo' : 'Usado'}
                                      </span>
                                      {item.free_shipping && (
                                        <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                                          <TruckIcon className="h-4 w-4" />
                                          Frete grátis
                                        </span>
                                      )}
                                    </div>
                                    <p className="font-bold text-base text-slate-900 dark:text-slate-100 mt-1">R$ {item.price.toFixed(2)}</p>
                                </div>
                                <div className="flex flex-col gap-1.5 items-center">
                                    <button type="button" onClick={() => applyPrice(item.price, item.title)} className="w-full text-xs font-semibold py-1 px-3 rounded-md bg-sky-600 text-white hover:bg-sky-700 transition-colors">
                                        Usar
                                    </button>
                                    <a href={item.permalink} target="_blank" rel="noopener noreferrer" className="w-full text-center text-xs font-semibold py-1 px-3 rounded-md bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 transition-colors">
                                        Ver
                                    </a>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Data da Compra</label>
          <div className="grid grid-cols-3 gap-2">
            <select value={purchaseDay} onChange={e => setPurchaseDay(parseInt(e.target.value))} className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm">
                {Array.from({length: daysInSelectedMonth}, (_, i) => i + 1).map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <select value={purchaseMonth} onChange={e => setPurchaseMonth(parseInt(e.target.value))} className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm">
                {MONTH_NAMES_SHORT.map((m, i) => <option key={i} value={i}>{m}</option>)}
            </select>
            <select value={purchaseYear} onChange={e => setPurchaseYear(parseInt(e.target.value))} className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm">
                {yearOptions.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="total-amount" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Valor Total (R$)</label>
              <input type="number" id="total-amount" value={totalAmount} onChange={e => setTotalAmount(e.target.value)} required min="0.01" step="0.01" placeholder="199.90" className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm"/>
            </div>
            <div>
              <label htmlFor="installments" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Nº de Parcelas</label>
              <input type="number" id="installments" value={installments} onChange={e => setInstallments(e.target.value)} required min="1" className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm"/>
            </div>
        </div>

        {parseInt(installments, 10) > 1 && (
            <div className="p-3 bg-slate-100 dark:bg-slate-700 rounded-md text-center">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                    {installments}x de <span className="font-bold text-slate-800 dark:text-slate-100">R$ {installmentValue}</span>
                </p>
            </div>
        )}

        <div>
            <label htmlFor="purchase-category" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Categoria</label>
            <select id="purchase-category" value={categoryId} onChange={e => setCategoryId(e.target.value)} required className="mt-1 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm">
                {expenseCategories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
            </select>
        </div>

        <div className="flex justify-end gap-4 pt-4">
          <button type="button" onClick={onClose} className="py-2 px-4 rounded-lg bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 font-semibold">Cancelar</button>
          <button type="submit" className="py-2 px-4 rounded-lg bg-blue-600 text-white font-semibold shadow hover:bg-blue-700">Adicionar Compra</button>
        </div>
      </form>
    </Modal>
  );
};

export default PurchaseModal;
