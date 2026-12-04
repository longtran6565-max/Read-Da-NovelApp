import axiosClient from './axiosClient';

const categoryApi = {
  getCategories: () => axiosClient.get('/categories'),
  getCategoryDetail: (id) => axiosClient.get(`/categories/${id}`),
};

export default categoryApi;

