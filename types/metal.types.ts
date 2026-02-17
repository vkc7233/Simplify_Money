export interface MetalPrice {
  symbol: string;
  name: string;
  price: number;
  currency: string;
  timestamp: string;
  changePercent?: number;
  open?: number;
  previousClose?: number;
  dayHigh?: number;
  dayLow?: number;
}

export interface MetalApiResponse {
  success: boolean;
  data: MetalPrice[];
  error?: string;
  isMock?: boolean;
}

export type MetalType = 'GOLD' | 'SILVER' | 'PLATINUM' | 'PALLADIUM';

export interface UseMetalsReturn {
  metals: MetalPrice[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  autoRefreshEnabled: boolean;
  toggleAutoRefresh: () => void;
}
