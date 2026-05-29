import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import { Spinner } from './Spinner';

interface AiPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (prompt: string) => Promise<void>;
}

export const AiPromptModal: React.FC<AiPromptModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) {
      setError('O prompt não pode estar vazio.');
      return;
    }
    setError('');
    setIsLoading(true);
    try {
      await onSubmit(prompt);
      // Let the parent component close the modal on success
    } catch (err: any) {
      setError(err.message || 'Falha ao processar o comando. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };
  
  useEffect(() => {
    if (isOpen) {
      setPrompt('');
      setError('');
      setIsLoading(false);
    }
  }, [isOpen]);

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-6">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Assistente Financeiro IA</h2>
        <div>
          <label htmlFor="ai-prompt" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Diga o que você quer fazer:
          </label>
          <textarea
            id="ai-prompt"
            rows={5}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={isLoading}
            placeholder="Ex: Adicionar gasto de R$50 com café hoje.
Ex: Lançar R$1200 de aluguel em 12x a partir de amanhã.
Ex: Remover o aluguel."
            className="mt-2 block w-full p-3 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm disabled:opacity-50"
          />
        </div>

        {error && <p className="text-sm text-red-500 text-center">{error}</p>}

        <div className="flex justify-end items-center gap-4 pt-4">
          <button type="button" onClick={onClose} disabled={isLoading} className="py-2 px-4 rounded-lg bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 font-semibold transition-colors disabled:opacity-50">
            Cancelar
          </button>
          <button type="submit" disabled={isLoading} className="py-2 px-4 rounded-lg bg-sky-600 text-white hover:bg-sky-700 font-semibold transition-colors shadow flex items-center gap-2 disabled:bg-sky-400 disabled:cursor-wait">
            {isLoading && <Spinner size="sm" />}
            {isLoading ? 'Processando...' : 'Executar'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
