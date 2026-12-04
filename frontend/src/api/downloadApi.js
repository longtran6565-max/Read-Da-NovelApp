import axiosClient from './axiosClient';

const downloadApi = {
  getDownloads: () => axiosClient.get('/downloads'),
  createDownload: (payload) => axiosClient.post('/downloads', payload),
  deleteDownload: (id) => axiosClient.delete(`/downloads/${id}`),
};

export default downloadApi;

