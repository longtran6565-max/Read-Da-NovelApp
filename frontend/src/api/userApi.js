import axiosClient from './axiosClient';

const userApi = {
  getProfile: () => axiosClient.get('/users/profile'),
  updateProfile: (payload) => axiosClient.put('/users/profile', payload),
  changePassword: (payload) => axiosClient.put('/users/change-password', payload),
};

export default userApi;

