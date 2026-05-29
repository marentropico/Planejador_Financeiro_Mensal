export enum EntryType {
  ENTRADA = 'entrada',
  SAIDA = 'saida',
}

export interface Category {
  id: string;
  name: string;
  type: EntryType;
  color: string;
  icon: string;
}

export interface Entry {
  id: string;
  day: number;
  month: number;
  year: number;
  amount: number;
  categoryId: string;
  type: EntryType;
  recurringId?: string;
  recurringDescription?: string;
}

export interface Investment {
  id:string;
  linkedEntryId: string;
  assetId: string; // coingecko id
  assetSymbol: string;
  assetName: string;
  quantity: number;
}

export interface CryptoAsset {
    id: string;
    symbol: string;
    name: string;
}

export interface PortfolioAsset {
  id: string; // coingecko id
  symbol: string;
  name: string;
}

export interface ChartData {
  x: string;
  Saldo: number;
}

export interface SimpleUser {
  uid: string;
  email: string | null;
  displayName: string | null;
}

export interface LocalProfileInfo {
  id: string;
  name: string;
}

export interface FinancialGoal {
  id: string;
  name: string;
  amount: number;
  priority: number; // 1-5
  targetInstallments: number;
  status: 'active' | 'completed';
}

export interface GoalAnalysisResult {
    goalId: string;
    strategy: 'outright' | 'saveup' | 'installments';
    canAfford: boolean;
    message: string;
    chartData?: ChartData[];
    totalInvested?: number;
    totalInterest?: number;
}