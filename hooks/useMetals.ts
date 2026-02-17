import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchMetalPrices } from '@/api/metalsApi';
import { MetalPrice, UseMetalsReturn } from '@/types/metal.types';

const AUTO_REFRESH_INTERVAL = 30000; // 30 seconds

/**
 * Custom hook to manage metal prices state
 * Handles loading, errors, refresh, and auto-refresh functionality
 */
export const useMetals = (): UseMetalsReturn => {
  const [metals, setMetals] = useState<MetalPrice[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState<boolean>(true);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isMountedRef = useRef<boolean>(true);

  /**
   * Fetch metal prices from API
   */
  const fetchData = useCallback(async () => {
    try {
      setError(null);

      const response = await fetchMetalPrices();

      if (!isMountedRef.current) return;

      // Always use returned data if present (mock or real)
      if (response.data && response.data.length) {
        setMetals(response.data);
      }

      // If API reported failure, surface message as a warning/error
      if (!response.success) {
        setError(response.error || 'Failed to fetch metal prices');
      } else {
        setError(null);
      }
    } catch (err) {
      if (!isMountedRef.current) return;

      const errorMessage =
        err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      console.error('Error in useMetals:', errorMessage);
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  /**
   * Manual refresh function
   */
  const refresh = useCallback(async () => {
    setLoading(true);
    await fetchData();
  }, [fetchData]);

  /**
   * Toggle auto-refresh on/off
   */
  const toggleAutoRefresh = useCallback(() => {
    setAutoRefreshEnabled((prev) => !prev);
  }, []);

  /**
   * Set up auto-refresh interval
   */
  useEffect(() => {
    if (autoRefreshEnabled) {
      intervalRef.current = setInterval(() => {
        console.log('🔄 Auto-refreshing metal prices...');
        fetchData();
      }, AUTO_REFRESH_INTERVAL);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [autoRefreshEnabled, fetchData]);

  /**
   * Initial data fetch on mount
   */
  useEffect(() => {
    isMountedRef.current = true;
    fetchData();

    return () => {
      isMountedRef.current = false;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [fetchData]);

  return {
    metals,
    loading,
    error,
    refresh,
    autoRefreshEnabled,
    toggleAutoRefresh,
  };
};
