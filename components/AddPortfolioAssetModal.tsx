import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import { CryptoAsset, PortfolioAsset } from '../types';
import { searchCryptos } from '../services/cryptoService';
import { Spinner } from './Spinner';
import { MagnifyingGlassIcon } from './icons/MagnifyingGlassIcon';

interface AddPortfolioAssetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddAsset: (asset: PortfolioAsset) => void;
  existingAssets: PortfolioAsset[];
}

const AddPortfolioAssetModal: React.FC<AddPortfolioAssetModalProps> = ({ isOpen, onClose, onAddAsset, existingAssets }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<CryptoAsset[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setSearchQuery('');
      setSearchResults([]);
      setIsSearching(false);
    }
  }, [isOpen]);

  useEffect(() => {
    let isMounted = true;
    const performSearch = async () => {
      if (searchQuery.length < 2) {
        setSearchResults([]);
        setIsSearching(false);
        return;
      }
      
      setIsSearching(true);
      try {
        const results = await searchCryptos(searchQuery);
        if (isMounted) setSearchResults(results);
      } catch (error) {
        console.error("Failed to search for cryptos:", error);
        if (isMounted) setSearchResults([]);
      } finally {
        if (isMounted) setIsSearching(false);
      }
    };

    performSearch();
    return () => { isMounted = false; };
  }, [searchQuery]);

  const existingAssetIds = new Set(existingAssets.map(a => a.id));

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Adicionar Cripto ao Portfólio</h2>
        
        <div className="relative">
          <label htmlFor="asset-search" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Buscar Criptomoeda
          </label>
          <div className="relative mt-1">
            <input
                type="text"
                id="asset-search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ex: Ethereum"
                className="w-full p-3 pr-10 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded-md shadow-sm"
                autoComplete="off"
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                {isSearching ? <Spinner size="sm" /> : <MagnifyingGlassIcon className="text-slate-400" />}
            </div>
          </div>
        </div>

        {searchResults.length > 0 && (
          <ul className="w-full mt-1 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-lg max-h-60 overflow-y-auto">
              {searchResults.map(asset => {
                const isAdded = existingAssetIds.has(asset.id);
                return (
                  <li key={asset.id} className="flex justify-between items-center px-4 py-2">
                      <div>
                          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{asset.name}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{asset.symbol.toUpperCase()}</p>
                      </div>
                      <button
                          type="button"
                          onClick={() => onAddAsset(asset)}
                          disabled={isAdded}
                          className="py-1 px-3 rounded-md text-sm font-semibold transition-colors disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed bg-sky-600 text-white hover:bg-sky-700"
                      >
                          {isAdded ? 'Adicionado' : 'Adicionar'}
                      </button>
                  </li>
                )
              })}
          </ul>
        )}
         
        <div className="flex justify-end pt-4">
            <button type="button" onClick={onClose} className="py-2 px-4 rounded-lg bg-sky-600 text-white hover:bg-sky-700 font-semibold transition-colors shadow">Concluir</button>
        </div>
      </div>
    </Modal>
  );
};

export default AddPortfolioAssetModal;