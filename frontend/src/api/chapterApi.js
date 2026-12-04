import axiosClient from './axiosClient';

const chapterApi = {
  getChapterList: (novelId) => axiosClient.get(`/novels/${novelId}/chapters`),
  getChapterDetail: (id) => axiosClient.get(`/chapters/${id}`),
};

export default chapterApi;

