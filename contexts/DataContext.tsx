import React, { createContext, useState, useMemo, useEffect, useContext, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { DataService, FirebaseDataService, LocalDataService } from '../services/dataService';
import { Category, Entry, Investment, PortfolioAsset, FinancialGoal } from '../types';
import { getLatestQuotesCC } from '../services/cryptoService';

interface DataContextType {
    categories: Category[];
    entries: Entry[];
    investments: Investment[];
    portfolioAssets: PortfolioAsset[];
    financialGoals: FinancialGoal[];
    loading: boolean;
    dataService: DataService | null;
    portfolioCurrentValue: number;
    setCategories: React.Dispatch<React.SetStateAction<Category[]>>;
    setEntries: React.Dispatch<React.SetStateAction<Entry[]>>;
    setInvestments: React.Dispatch<React.SetStateAction<Investment[]>>;
    setPortfolioAssets: React.Dispatch<React.SetStateAction<PortfolioAsset[]>>;
    setFinancialGoals: React.Dispatch<React.SetStateAction<FinancialGoal[]>>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { user, localProfile } = useAuth();
    const [loading, setLoading] = useState(true);

    const [categories, setCategories] = useState<Category[]>([]);
    const [entries, setEntries] = useState<Entry[]>([]);
    const [investments, setInvestments] = useState<Investment[]>([]);
    const [portfolioAssets, setPortfolioAssets] = useState<PortfolioAsset[]>([]);
    const [financialGoals, setFinancialGoals] = useState<FinancialGoal[]>([]);
    const [portfolioCurrentValue, setPortfolioCurrentValue] = useState(0);

    const dataService = useMemo<DataService | null>(() => {
        if (user) return new FirebaseDataService(user.uid);
        if (localProfile) return new LocalDataService(localProfile.id);
        return null;
    }, [user, localProfile]);

    useEffect(() => {
        if (!dataService) {
            setCategories([]);
            setEntries([]);
            setInvestments([]);
            setPortfolioAssets([]);
            setFinancialGoals([]);
            setLoading(false);
            return;
        }

        const loadData = async () => {
            setLoading(true);
            try {
                const { categories, entries, investments, portfolioAssets, financialGoals } = await dataService.initialize();
                setCategories(categories);
                setEntries(entries.sort((a,b) => new Date(a.year, a.month, a.day).getTime() - new Date(b.year, b.month, b.day).getTime()));
                setInvestments(investments);
                setPortfolioAssets(portfolioAssets);
                setFinancialGoals(financialGoals);
            } catch (error) {
                console.error("Failed to load data:", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [dataService]);

    useEffect(() => {
        if (investments.length === 0) {
            setPortfolioCurrentValue(0);
            return;
        }
        const fetchPortfolioValue = async () => {
            // FIX: Use Array.from() for better type inference from Set to Array, resolving a 'unknown[]' type error.
            const assetSymbols: string[] = Array.from(new Set(investments.map(inv => inv.assetSymbol.toUpperCase())));
            if (assetSymbols.length === 0) return;
            try {
                const prices = await getLatestQuotesCC(assetSymbols);
                const totalValue = investments.reduce((sum, inv) => {
                    const price = prices[inv.assetSymbol.toUpperCase()];
                    return price ? sum + inv.quantity * price : sum;
                }, 0);
                setPortfolioCurrentValue(totalValue);
            } catch (error) {
                console.error("Failed to fetch crypto prices:", error);
            }
        };
        fetchPortfolioValue();
        const intervalId = setInterval(fetchPortfolioValue, 5 * 60 * 1000);
        return () => clearInterval(intervalId);
    }, [investments]);


    const value = {
        categories, setCategories,
        entries, setEntries,
        investments, setInvestments,
        portfolioAssets, setPortfolioAssets,
        financialGoals, setFinancialGoals,
        loading,
        dataService,
        portfolioCurrentValue
    };

    return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

export const useData = (): DataContextType => {
    const context = useContext(DataContext);
    if (context === undefined) throw new Error('useData must be used within a DataProvider');
    return context;
};
