import { Platform } from 'react-native';

export const APP_NAME = 'Read-Da-NovelApp';

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ||
  Platform.select({
    android: 'http://10.0.2.2:3000/api',
    ios: 'http://localhost:3000/api',
    default: 'http://localhost:3000/api',
  });

export const NOVEL_STATUS_OPTIONS = [
  { label: 'Tất cả', value: '' },
  { label: 'Đang ra', value: 'ONGOING' },
  { label: 'Hoàn thành', value: 'COMPLETED' },
  { label: 'Tạm dừng', value: 'PAUSED' },
];

export const SORT_OPTIONS = [
  { label: 'Mới cập nhật', value: '' },
  { label: 'Lượt xem', value: 'popular' },
  { label: 'Đánh giá', value: 'rating' },
];

export const READER_BACKGROUNDS = [
  { key: 'paper', label: 'Giấy ngà', background: '#f4ecdc', text: '#2a241f' },
  { key: 'mist', label: 'Sương nhạt', background: '#ebf0f1', text: '#1c2529' },
  { key: 'night', label: 'Đêm dịu', background: '#101417', text: '#e5e1d8' },
];

export const THEME_COLORS = {
  accent: '#446353',
  accentMuted: '#91a99f',
  accentSoft: '#dce7e1',
  accentDeep: '#22362d',
  dark: '#13110f',
  background: '#f4efe8',
  paper: '#f8f4ee',
  surface: '#fcfaf6',
  surfaceMuted: '#ebe3d7',
  textPrimary: '#1f1b18',
  textSecondary: '#6f665c',
  success: '#3f715b',
  danger: '#a64c3d',
  border: '#d8cfc1',
  shadow: 'rgba(31, 27, 24, 0.08)',
};

export const FONT_FAMILIES = {
  display: Platform.select({
    ios: 'Georgia',
    android: 'serif',
    default: 'serif',
  }),
  body: Platform.select({
    ios: 'System',
    android: 'sans-serif',
    default: 'System',
  }),
  mono: Platform.select({
    ios: 'Menlo',
    android: 'monospace',
    default: 'monospace',
  }),
};

const NOVEL_STATUS_LABELS = {
  ONGOING: 'Đang ra',
  COMPLETED: 'Hoàn thành',
  PAUSED: 'Tạm dừng',
};

export function getNovelStatusLabel(status) {
  return NOVEL_STATUS_LABELS[status] || status || 'Đang cập nhật';
}

export const DEFAULT_READER_SETTINGS = {
  darkMode: false,
  fontSize: 18,
  backgroundKey: 'paper',
};
