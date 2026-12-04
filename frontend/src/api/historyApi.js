import axiosClient from './axiosClient';

const historyApi = {
  getHistories: () => axiosClient.get('/histories'),
  saveHistory: (payload) => axiosClient.post('/histories', payload),
  deleteHistory: (id) => axiosClient.delete(`/histories/${id}`),
  clearHistories: () => axiosClient.delete('/histories'),
};

export default historyApi;

