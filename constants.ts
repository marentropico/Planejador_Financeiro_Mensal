import { Category, EntryType } from './types';

export const INITIAL_CATEGORIES: Category[] = [
  // Entradas (ordenadas por relevância)
  { id: 'cat-in-1', name: 'Salário', type: EntryType.ENTRADA, color: 'emerald', icon: 'banknotes' },
  { id: 'cat-in-2', name: 'Serviços', type: EntryType.ENTRADA, color: 'teal', icon: 'briefcase' },
  { id: 'cat-in-3', name: 'Vendas', type: EntryType.ENTRADA, color: 'green', icon: 'arrow-trending-up' },
  { id: 'cat-in-4', name: 'Freelance', type: EntryType.ENTRADA, color: 'sky', icon: 'wrench' },
  { id: 'cat-in-5', name: 'Bônus', type: EntryType.ENTRADA, color: 'yellow', icon: 'sparkles' },
  { id: 'cat-in-6', name: 'Investimentos', type: EntryType.ENTRADA, color: 'lime', icon: 'arrow-trending-up' },
  { id: 'cat-in-7', name: 'Aluguel Recebido', type: EntryType.ENTRADA, color: 'cyan', icon: 'home' },
  { id: 'cat-in-8', name: 'Reembolso', type: EntryType.ENTRADA, color: 'indigo', icon: 'arrow-uturn-left' },
  { id: 'cat-in-9', name: 'Presente', type: EntryType.ENTRADA, color: 'purple', icon: 'gift' },
  { id: 'cat-in-10', name: 'Outras Entradas', type: EntryType.ENTRADA, color: 'slate', icon: 'globe' },
  
  // Saídas (ordenadas por relevância)
  { id: 'cat-out-1', name: 'Moradia', type: EntryType.SAIDA, color: 'rose', icon: 'home' },
  { id: 'cat-out-2', name: 'Alimentação', type: EntryType.SAIDA, color: 'orange', icon: 'cart' },
  { id: 'cat-out-3', name: 'Contas Fixas', type: EntryType.SAIDA, color: 'red', icon: 'receipt-tax' },
  { id: 'cat-out-4', name: 'Transporte', type: EntryType.SAIDA, color: 'amber', icon: 'card' },
  { id: 'cat-out-5', name: 'Saúde', type: EntryType.SAIDA, color: 'pink', icon: 'heart' },
  { id: 'cat-out-6', name: 'Lazer', type: EntryType.SAIDA, color: 'fuchsia', icon: 'sparkles' },
  { id: 'cat-out-7', name: 'Compras', type: EntryType.SAIDA, color: 'violet', icon: 'tag' },
  { id: 'cat-out-8', name: 'Dívidas', type: EntryType.SAIDA, color: 'stone', icon: 'banknotes' },
  { id: 'cat-out-9', name: 'Investimentos', type: EntryType.SAIDA, color: 'blue', icon: 'arrow-trending-up' },
  { id: 'cat-out-10', name: 'Educação', type: EntryType.SAIDA, color: 'indigo', icon: 'academic' },
  { id: 'cat-out-11', name: 'Impostos', type: EntryType.SAIDA, color: 'neutral', icon: 'receipt-tax' },
  { id: 'cat-out-12', name: 'Outras Saídas', type: EntryType.SAIDA, color: 'gray', icon: 'globe' },
];

export const AVAILABLE_ICONS = [
    'banknotes', 'briefcase', 'arrow-trending-up', 'wrench', 'sparkles', 'home', 
    'arrow-uturn-left', 'gift', 'globe', 'cart', 'receipt-tax', 'card', 
    'heart', 'tag', 'academic', 'store', 'video', 'truck', 'trophy'
];


export const TAILWIND_COLOR_PALETTE = [
    'slate', 'gray', 'zinc', 'neutral', 'stone', 
    'red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal', 'cyan', 'sky', 
    'blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose'
];