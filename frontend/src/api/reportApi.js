import axiosClient from './axiosClient';

const reportApi = {
  createReport: (payload) => axiosClient.post('/reports', payload),
};

export default reportApi;

