import axiosClient from './axiosClient';

const novelApi = {
  getNovels: (params = {}) => axiosClient.get('/novels', { params }),
  getFeaturedNovels: () => axiosClient.get('/novels/featured'),
  getLatestNovels: () => axiosClient.get('/novels/latest'),
  getPopularNovels: () => axiosClient.get('/novels/popular'),
  searchNovels: (params = {}) => axiosClient.get('/novels/search', { params }),
  getNovelDetail: (id) => axiosClient.get(`/novels/${id}`),
};

export default novelApi;

