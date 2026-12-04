import React from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

import useReaderSettings from '../hooks/useReaderSettings';
import { clearOfflineDownloads, selectDownloadItems } from '../store/librarySlice';
import { clearLocalReadingProgress } from '../services/offlineStorage';
import { READER_BACKGROUNDS, THEME_COLORS } from '../utils/constants';

function SettingRow({ title, description, children }) {
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingTextWrap}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingDescription}>{description}</Text>
      </View>
      {children}
    </View>
  );
}

export default function SettingsScreen() {
  const dispatch = useDispatch();
  const { settings, setDarkMode, setFontSize, setBackgroundKey } = useReaderSettings();
  const downloads = useSelector(selectDownloadItems);

  const handleClearDownloads = async () => {
    if (downloads.length === 0) {
      Alert.alert('Thông báo', 'Không có dữ liệu offline để xóa.');
      return;
    }

    try {
      await dispatch(clearOfflineDownloads()).unwrap();
      Alert.alert('Hoàn tất', 'Đã xóa tất cả chương offline trên thiết bị.');
    } catch (requestError) {
      Alert.alert('Thông báo', requestError || 'Không thể xóa cache offline.');
    }
  };

  const handleClearLocalHistory = async () => {
    await clearLocalReadingProgress();
    Alert.alert('Hoàn tất', 'Đã xóa lịch sử đọc cục bộ trên thiết bị.');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <SettingRow description="Chuyển giao diện tối cho trải nghiệm đọc ban đêm." title="Dark mode">
        <Switch onValueChange={setDarkMode} value={settings.darkMode} />
      </SettingRow>

      <SettingRow description="Điều chỉnh cỡ chữ mặc định trong màn hình đọc." title="Cỡ chữ">
        <View style={styles.fontAdjustRow}>
          <TouchableOpacity
            onPress={() => setFontSize(Math.max(settings.fontSize - 1, 14))}
            style={styles.adjustButton}
          >
            <Text style={styles.adjustButtonText}>A-</Text>
          </TouchableOpacity>
          <Text style={styles.fontSizeText}>{settings.fontSize}</Text>
          <TouchableOpacity
            onPress={() => setFontSize(Math.min(settings.fontSize + 1, 28))}
            style={styles.adjustButton}
          >
            <Text style={styles.adjustButtonText}>A+</Text>
          </TouchableOpacity>
        </View>
      </SettingRow>

      <Text style={styles.sectionTitle}>Nền đọc</Text>
      <View style={styles.backgroundWrap}>
        {READER_BACKGROUNDS.map((item) => (
          <TouchableOpacity
            key={item.key}
            onPress={() => setBackgroundKey(item.key)}
            style={[
              styles.backgroundOption,
              {
                backgroundColor: item.background,
                borderColor: settings.backgroundKey === item.key ? THEME_COLORS.accent : '#eadfcf',
              },
            ]}
          >
            <Text style={{ color: item.text, fontWeight: '700' }}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity onPress={handleClearDownloads} style={styles.actionCard}>
        <Text style={styles.actionTitle}>Xóa cache offline</Text>
        <Text style={styles.actionDescription}>Gỡ tất cả chương đã tải khỏi thiết bị.</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={handleClearLocalHistory} style={styles.actionCard}>
        <Text style={styles.actionTitle}>Xóa lịch sử đọc local</Text>
        <Text style={styles.actionDescription}>Chỉ xóa dữ liệu cục bộ, không xóa trên server.</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
  },
  settingRow: {
    backgroundColor: '#fffaf2',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#eadfcf',
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingTextWrap: {
    flex: 1,
    marginRight: 16,
  },
  settingTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: THEME_COLORS.textPrimary,
  },
  settingDescription: {
    marginTop: 6,
    color: THEME_COLORS.textSecondary,
    lineHeight: 22,
  },
  fontAdjustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  adjustButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f2e6d3',
  },
  adjustButtonText: {
    color: THEME_COLORS.textPrimary,
    fontWeight: '700',
  },
  fontSizeText: {
    minWidth: 36,
    textAlign: 'center',
    fontWeight: '700',
    color: THEME_COLORS.textPrimary,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: THEME_COLORS.textPrimary,
    marginBottom: 12,
  },
  backgroundWrap: {
    gap: 12,
    marginBottom: 20,
  },
  backgroundOption: {
    borderRadius: 18,
    borderWidth: 2,
    padding: 16,
  },
  actionCard: {
    backgroundColor: '#fffaf2',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#eadfcf',
    marginBottom: 14,
  },
  actionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: THEME_COLORS.textPrimary,
  },
  actionDescription: {
    marginTop: 6,
    color: THEME_COLORS.textSecondary,
    lineHeight: 22,
  },
});
