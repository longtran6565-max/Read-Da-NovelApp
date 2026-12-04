import axiosClient from './axiosClient';

const notificationApi = {
  getNotifications: () => axiosClient.get('/notifications'),
  markRead: (id) => axiosClient.put(`/notifications/${id}/read`),
  markAllRead: () => axiosClient.put('/notifications/read-all'),
};

export default notificationApi;

