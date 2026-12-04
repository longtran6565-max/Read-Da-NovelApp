import { useCallback, useState } from 'react';

import categoryApi from '../api/categoryApi';
import novelApi from '../api/novelApi';

export default function useNovels() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const runRequest = useCallback(async (request) => {
    setLoading(true);
    setError('');

    try {
      return await request();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Không thể tải dữ liệu');
      throw requestError;
    } finally {
      setLoading(false);
    }
  }, []);

  const loadHomeData = useCallback(async () => {
    return runRequest(async () => {
      const [featured, latest, popular, categories] = await Promise.all([
        novelApi.getFeaturedNovels(),
        novelApi.getLatestNovels(),
        novelApi.getPopularNovels(),
        categoryApi.getCategories(),
      ]);

      return {
        featured: featured.data.data,
        latest: latest.data.data,
        popular: popular.data.data,
        categories: categories.data.data,
      };
    });
  }, [runRequest]);

  const searchNovels = useCallback(async (params) => {
    return runRequest(async () => {
      const response = await novelApi.searchNovels(params);
      return {
        items: response.data.data,
        pagination: response.data.pagination,
      };
    });
  }, [runRequest]);

  const loadNovelDetail = useCallback(async (id) => {
    return runRequest(async () => {
      const response = await novelApi.getNovelDetail(id);
      return response.data.data;
    });
  }, [runRequest]);

  return {
    loading,
    error,
    loadHomeData,
    searchNovels,
    loadNovelDetail,
  };
}
