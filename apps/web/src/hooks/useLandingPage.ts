'use client';

import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import { webLogger } from '@/lib/logger';
import type { LandingPageConfig } from '@/components/homepage/landing-page-types';
import { DEFAULT_LANDING_PAGE_CONFIG } from '@/components/homepage/landing-page-types';

interface UseLandingPageReturn {
  config: LandingPageConfig;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * Hook to fetch landing page content from the public API
 * Falls back to default config if API fails
 */
export function useLandingPage(): UseLandingPageReturn {
  const [config, setConfig] = useState<LandingPageConfig>(DEFAULT_LANDING_PAGE_CONFIG);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchContent = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Fetch from the public endpoint via gateway
      const response = await api.request<LandingPageConfig>('/v1/public/settings/landing-page');

      if (response.success && response.data) {
        // Merge with defaults to ensure all sections have fallbacks
        const mergedConfig = {
          ...DEFAULT_LANDING_PAGE_CONFIG,
          ...response.data,
        };
        setConfig(mergedConfig);
        webLogger.log('[LandingPage] Content loaded from API', {
          sections: Object.keys(response.data),
        });
      } else {
        // Use defaults if API returns empty or fails
        setConfig(DEFAULT_LANDING_PAGE_CONFIG);
        webLogger.warn('[LandingPage] Using default config - API response:', response);
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to fetch landing page content';
      webLogger.error('[LandingPage] Fetch error:', err);
      setError(errorMsg);
      // Keep defaults on error
      setConfig(DEFAULT_LANDING_PAGE_CONFIG);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  return {
    config,
    isLoading,
    error,
    refetch: fetchContent,
  };
}
