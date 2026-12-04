import axiosClient from './axiosClient';

const favoriteApi = {
  getFavorites: () => axiosClient.get('/favorites'),
  addFavorite: (novelId) => axiosClient.post(`/favorites/${novelId}`),
  removeFavorite: (novelId) => axiosClient.delete(`/favorites/${novelId}`),
};

export default favoriteApi;

