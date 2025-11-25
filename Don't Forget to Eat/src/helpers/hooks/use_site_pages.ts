import { useState, useEffect } from 'react';
import { getIndexData, isValidSitePages } from '../data_manager/data_manager';
import type { SitePages } from '../../constants/data_struct/data_interface';

// Hook to load and validate the app's site pages from bundled/index data
export function useSitePages() {
  const [pages, setPages] = useState<SitePages | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let isMounted = true;

  const loadPages = async () => {
      try {
        const data = await getIndexData();
    if (!isMounted) return;
    if (isValidSitePages(data)) setPages(data);
    else throw new Error('Invalid site pages data structure');
    setIsLoading(false);
      } catch (e) {
        if (isMounted) {
          setError(e instanceof Error ? e : new Error('Failed to load pages'));
          setIsLoading(false);
        }
      }
    };

    loadPages();

    return () => {
      isMounted = false;
    };
  }, []);

  return { pages, isLoading, error };
}


