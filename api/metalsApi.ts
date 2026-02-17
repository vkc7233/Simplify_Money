import axios, { AxiosError } from 'axios';
import { MetalPrice, MetalApiResponse } from '@/types/metal.types';

const API_TIMEOUT = 10000;
const ENV_USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK_DATA;
const API_KEY = process.env.EXPO_PUBLIC_GOLD_API_KEY || process.env.GOLD_API_KEY;
const USE_MOCK_DATA = ENV_USE_MOCK === 'true' || !API_KEY;

/**
 * Generate mock data for precious metals
 * This provides realistic fallback data when API is unavailable
 */
const generateMockData = (): MetalPrice[] => {
  const baseDate = new Date();

  const generatePrice = (base: number, variance: number) => {
    return base + (Math.random() - 0.5) * variance;
  };

  const generateChange = () => {
    return (Math.random() - 0.5) * 4;
  };

  return [
    {
      symbol: 'XAU',
      name: 'Gold (24K)',
      price: generatePrice(2045.50, 20),
      currency: 'USD',
      timestamp: baseDate.toISOString(),
      changePercent: generateChange(),
      open: 2038.20,
      previousClose: 2041.80,
      dayHigh: 2052.30,
      dayLow: 2035.10,
    },
    {
      symbol: 'XAG',
      name: 'Silver',
      price: generatePrice(24.15, 0.5),
      currency: 'USD',
      timestamp: baseDate.toISOString(),
      changePercent: generateChange(),
      open: 24.05,
      previousClose: 24.12,
      dayHigh: 24.45,
      dayLow: 23.95,
    },
    {
      symbol: 'XPT',
      name: 'Platinum',
      price: generatePrice(925.80, 10),
      currency: 'USD',
      timestamp: baseDate.toISOString(),
      changePercent: generateChange(),
      open: 921.50,
      previousClose: 923.20,
      dayHigh: 930.40,
      dayLow: 918.60,
    },
    {
      symbol: 'XPD',
      name: 'Palladium',
      price: generatePrice(1045.25, 15),
      currency: 'USD',
      timestamp: baseDate.toISOString(),
      changePercent: generateChange(),
      open: 1038.90,
      previousClose: 1042.30,
      dayHigh: 1055.70,
      dayLow: 1035.20,
    },
  ];
};

/**
 * Fetch metal prices from real API
 * Replace this with actual API implementation when API key is available
 */
const transformApiResponse = (data: any): MetalPrice[] => {
  const symbols = ['XAU', 'XAG', 'XPT', 'XPD'];

  // If response is an array, try to map common fields
  if (Array.isArray(data)) {
    return data
      .map((item: any) => {
        return {
          symbol: item.code || item.symbol || item.asset || '',
          name: item.name || item.currency || '',
          price: Number(item.price || item.value || item.last || 0),
          currency: item.currency || 'USD',
          timestamp: item.timestamp || new Date().toISOString(),
          changePercent: typeof item.change === 'number' ? item.change : undefined,
          open: item.open ? Number(item.open) : undefined,
          previousClose: item.previousClose ? Number(item.previousClose) : undefined,
          dayHigh: item.high ? Number(item.high) : undefined,
          dayLow: item.low ? Number(item.low) : undefined,
        } as MetalPrice;
      })
      .filter((m) => m.symbol);
  }

  // If response is an object with keys for each symbol
  if (typeof data === 'object' && data !== null) {
    const results: MetalPrice[] = [];
    // goldapi.io returns an object per request or keyed by symbol
    symbols.forEach((sym) => {
      const entry = data[sym] || data[sym.toLowerCase()];
      if (entry) {
        results.push({
          symbol: sym,
          name: entry.name || sym,
          price: Number(entry.price || entry.last || 0),
          currency: entry.currency || 'USD',
          timestamp: entry.timestamp || new Date().toISOString(),
          changePercent: typeof entry.changes === 'number' ? entry.changes : undefined,
          open: entry.open ? Number(entry.open) : undefined,
          previousClose: entry.previousClose ? Number(entry.previousClose) : undefined,
          dayHigh: entry.high ? Number(entry.high) : undefined,
          dayLow: entry.low ? Number(entry.low) : undefined,
        });
      }
    });

    // If we collected anything, return it
    if (results.length) return results;

    // Fallback: if object appears to contain a single metal
    if (data.price) {
      return [
        {
          symbol: data.code || data.symbol || 'XAU',
          name: data.name || 'Gold',
          price: Number(data.price),
          currency: data.currency || 'USD',
          timestamp: data.timestamp || new Date().toISOString(),
        },
      ];
    }
  }

  return [];
};

const fetchFromRealApi = async (): Promise<MetalPrice[]> => {
  if (!API_KEY) {
    throw new Error('No API key configured for real metal API');
  }

  try {
    // Try GoldAPI.io format first (supports multiple codes in a single call)
    const url = 'https://www.goldapi.io/api/XAU,XAG,XPT,XPD/USD';
    const response = await axios.get(url, {
      headers: { 'x-access-token': API_KEY },
      timeout: API_TIMEOUT,
    });

    const transformed = transformApiResponse(response.data);
    if (transformed.length) return transformed;

    // If not returned, attempt an alternate endpoint structure
    // e.g., some APIs return a `rates` object keyed by symbol
    if (response.data && response.data.rates) {
      return transformApiResponse(response.data.rates);
    }

    throw new Error('Unable to transform API response to MetalPrice[]');
  } catch (err) {
    const axiosError = err as AxiosError;
    console.error('Real API Error:', axiosError?.message || err);
    throw err;
  }
};

/**
 * Main function to fetch metal prices
 * Attempts real API first, falls back to mock data on failure
 */
export const fetchMetalPrices = async (): Promise<MetalApiResponse> => {
  try {
    if (USE_MOCK_DATA) {
      console.log(' Using mock data for metal prices');
      await new Promise((resolve) => setTimeout(resolve, 800));

      return {
        success: true,
        data: generateMockData(),
      };
    }

    console.log('🌐 Fetching real metal prices from API');
    const data = await fetchFromRealApi();

    return {
      success: true,
      data,
    };
  } catch (error) {
    const axiosError = error as AxiosError;

    if (axiosError.code === 'ECONNABORTED') {
      console.log('⏱️ Request timeout, using mock data');
    } else if (!axiosError.response) {
      console.log('📡 No internet connection, using mock data');
    } else {
      console.log('❌ API error, using mock data:', axiosError.message);
    }

    return {
      success: false,
      data: generateMockData(),
      error: 'Using mock data: real API not configured or unavailable',
      isMock: true,
    };
  }
};

/**
 * Get single metal price by symbol
 */
export const fetchMetalBySymbol = async (
  symbol: string
): Promise<MetalPrice | null> => {
  try {
    const response = await fetchMetalPrices();
    const metal = response.data.find((m) => m.symbol === symbol);
    return metal || null;
  } catch (error) {
    console.error('Error fetching metal by symbol:', error);
    return null;
  }
};
