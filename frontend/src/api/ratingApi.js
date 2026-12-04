import axiosClient from './axiosClient';

const ratingApi = {
  getNovelRatings: (novelId) => axiosClient.get(`/novels/${novelId}/ratings`),
  createRating: (payload) => axiosClient.post('/ratings', payload),
  updateRating: (id, payload) => axiosClient.put(`/ratings/${id}`, payload),
  deleteRating: (id) => axiosClient.delete(`/ratings/${id}`),
};

export default ratingApi;

