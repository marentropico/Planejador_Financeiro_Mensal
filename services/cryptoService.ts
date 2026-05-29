import { CryptoAsset } from "../types";

const COINGECKO_API_URL = 'https://api.coingecko.com/api/v3';
const CRYPTOCOMPARE_API_URL = 'https://min-api.cryptocompare.com/data';
const CRYPTOCOMPARE_API_KEY = '0fd771f2795f001febdcfaf4dbaf0b4e569dce78c5dc83368b99b8d99e75bfc8';

// --- Caching Layer ---
const cache = new Map<string, { data: any; timestamp: number }>();

const withCache = async <T>(key: string, fetchFn: () => Promise<T>, durationMs: number): Promise<T> => {
    const now = Date.now();
    const cachedItem = cache.get(key);

    if (cachedItem && (now - cachedItem.timestamp < durationMs)) {
        return Promise.resolve(cachedItem.data as T);
    }
    
    try {
        const data = await fetchFn();
        cache.set(key, { data, timestamp: now });
        return data;
    } catch (error) {
        if (cachedItem) {
            console.warn(`[Cache] Fetch failed for ${key}. Returning stale data.`, error);
            return Promise.resolve(cachedItem.data as T);
        }
        throw error;
    }
};

// Debounce helper function
function debounce<F extends (...args: any[]) => any>(func: F, waitFor: number) {
  let timeout: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<F>): Promise<ReturnType<F>> =>
    new Promise(resolve => {
      if (timeout) clearTimeout(timeout);
      timeout = setTimeout(() => resolve(func(...args)), waitFor);
    });
}

/**
 * Searches for crypto assets on CoinGecko.
 */
const searchCryptosAPI = async (query: string): Promise<CryptoAsset[]> => {
    if (!query.trim()) return [];
    try {
        const response = await fetch(`${COINGECKO_API_URL}/search?query=${encodeURIComponent(query)}`);
        if (!response.ok) throw new Error(`CoinGecko search API responded with status ${response.status}`);
        const data = await response.json();
        return data.coins.slice(0, 10).map((coin: any) => ({
            id: coin.id,
            symbol: coin.symbol,
            name: coin.name,
        }));
    } catch (error) {
        console.error("Error searching cryptos:", error);
        return [];
    }
};
export const searchCryptos = debounce(searchCryptosAPI, 300);

/**
 * Gets the latest price for a list of crypto assets from CryptoCompare.
 */
export const getLatestQuotesCC = async (symbols: string[]): Promise<{ [key: string]: number }> => {
    if (symbols.length === 0) return {};

    const sortedSymbols = [...symbols].sort().join(',');
    const cacheKey = `cc-quotes-${sortedSymbols}`;
    const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

    const fetchFn = async () => {
        const url = `${CRYPTOCOMPARE_API_URL}/pricemulti?fsyms=${sortedSymbols}&tsyms=BRL&api_key=${CRYPTOCOMPARE_API_KEY}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error(`CryptoCompare pricemulti API responded with status ${response.status}`);
        const data = await response.json();
        const prices: { [key: string]: number } = {};
        for (const symbol in data) {
            if (data[symbol] && data[symbol].BRL) {
                prices[symbol] = data[symbol].BRL;
            }
        }
        return prices;
    };

    try {
        return await withCache(cacheKey, fetchFn, CACHE_DURATION);
    } catch (error) {
        console.error("Error fetching latest quotes from CryptoCompare:", error);
        return {};
    }
};

/**
 * Gets historical market data from CryptoCompare.
 */
export const getHistoricalDataCC = async (
    assetSymbol: string,
    days: number
): Promise<{ timestamp: number; price: number }[]> => {
    if (!assetSymbol) return [];

    const cacheKey = `cc-historical-${assetSymbol}-${days}`;
    const CACHE_DURATION = 60 * 60 * 1000; // 1 hour

    const fetchFn = async () => {
        const url = `${CRYPTOCOMPARE_API_URL}/v2/histoday?fsym=${assetSymbol}&tsym=BRL&limit=${days}&api_key=${CRYPTOCOMPARE_API_KEY}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error(`CryptoCompare histoday API responded with status ${response.status}`);
        const data = await response.json();
        if (data.Response === 'Error' || !data.Data?.Data) return [];

        return data.Data.Data.map((pricePoint: any) => ({
            timestamp: pricePoint.time * 1000, // Convert to ms
            price: pricePoint.close,
        }));
    };

    try {
       return await withCache(cacheKey, fetchFn, CACHE_DURATION);
    } catch (error) {
        console.error(`Error fetching historical data from CryptoCompare for ${assetSymbol}:`, error);
        return [];
    }
};

/**
 * Gets the historical price for a single crypto asset on a specific date from CryptoCompare.
 */
export const getHistoricalPriceOnDateCC = async (assetSymbol: string, date: Date): Promise<number> => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const requestDate = new Date(date);
    requestDate.setHours(0, 0, 0, 0);

    if (requestDate > today) {
        console.warn(`[API Guard] Attempted to fetch historical price for a future date: ${date.toISOString()}. Aborting.`);
        return 0;
    }
    
    const timestamp = Math.floor(requestDate.getTime() / 1000); // Unix timestamp in seconds
    const cacheKey = `cc-history-${assetSymbol}-${timestamp}`;
    const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

    const fetchFn = async () => {
        const url = `${CRYPTOCOMPARE_API_URL}/pricehistorical?fsym=${assetSymbol}&tsyms=BRL&ts=${timestamp}&api_key=${CRYPTOCOMPARE_API_KEY}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error(`CryptoCompare pricehistorical API responded with status ${response.status}`);
        const data = await response.json();
        
        if (data[assetSymbol] && data[assetSymbol].BRL) {
            return data[assetSymbol].BRL;
        }
        throw new Error(`Invalid data structure or currency not found from CryptoCompare history API`);
    };
    
    try {
        return await withCache(cacheKey, fetchFn, CACHE_DURATION);
    } catch(error) {
        console.error(`Error fetching historical price from CryptoCompare for ${assetSymbol} on ${date.toISOString()}:`, error);
        return 0;
    }
}