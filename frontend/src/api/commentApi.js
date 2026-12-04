import axiosClient from './axiosClient';

const commentApi = {
  getNovelComments: (novelId) => axiosClient.get(`/novels/${novelId}/comments`),
  createComment: (payload) => axiosClient.post('/comments', payload),
  updateComment: (id, payload) => axiosClient.put(`/comments/${id}`, payload),
  deleteComment: (id) => axiosClient.delete(`/comments/${id}`),
};

export default commentApi;

