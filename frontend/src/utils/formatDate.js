export const formatDateTime = (value) => {
  if (!value) {
    return '';
  }

  return new Date(value).toLocaleString('vi-VN');
};

export const formatRelativeTime = (value) => {
  if (!value) {
    return '';
  }

  const diffMs = Date.now() - new Date(value).getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

  if (diffHours < 1) {
    const diffMinutes = Math.max(Math.floor(diffMs / (1000 * 60)), 1);
    return `${diffMinutes} phút trước`;
  }

  if (diffHours < 24) {
    return `${diffHours} giờ trước`;
  }

  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} ngày trước`;
};

