import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import reportApi from '../api/reportApi';
import AppButton from '../components/AppButton';
import { THEME_COLORS } from '../utils/constants';

const REASONS = [
  'Nội dung sai phạm',
  'Thông tin sai lệch',
  'Chương lỗi hoặc thiếu',
  'Spam hoặc quảng cáo',
];

export default function ReportNovelScreen({ navigation, route }) {
  const { novelId } = route.params;
  const [reason, setReason] = useState(REASONS[0]);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    try {
      setLoading(true);
      await reportApi.createReport({
        novelId,
        reason,
        description,
      });
      Alert.alert('Hoàn tất', 'Báo cáo của bạn đã được gửi.');
      navigation.goBack();
    } catch (requestError) {
      Alert.alert('Thông báo', requestError.response?.data?.message || 'Không thể gửi báo cáo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.sectionTitle}>Lý do báo cáo</Text>
      <View style={styles.reasonWrap}>
        {REASONS.map((item) => (
          <TouchableOpacity
            key={item}
            onPress={() => setReason(item)}
            style={[styles.reasonChip, reason === item && styles.reasonChipActive]}
          >
            <Text style={[styles.reasonText, reason === item && styles.reasonTextActive]}>{item}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Mô tả thêm</Text>
      <TextInput
        multiline
        onChangeText={setDescription}
        placeholder="Mô tả chi tiết nếu cần..."
        placeholderTextColor="#8a7f72"
        style={styles.textArea}
        value={description}
      />

      <AppButton loading={loading} onPress={handleSubmit} title="Gửi báo cáo" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: THEME_COLORS.textPrimary,
    marginBottom: 14,
  },
  reasonWrap: {
    gap: 12,
    marginBottom: 24,
  },
  reasonChip: {
    padding: 16,
    borderRadius: 18,
    backgroundColor: '#fffaf2',
    borderWidth: 1,
    borderColor: '#eadfcf',
  },
  reasonChipActive: {
    backgroundColor: THEME_COLORS.accent,
    borderColor: THEME_COLORS.accent,
  },
  reasonText: {
    color: THEME_COLORS.textPrimary,
    fontWeight: '700',
  },
  reasonTextActive: {
    color: '#ffffff',
  },
  textArea: {
    minHeight: 140,
    backgroundColor: '#fffaf2',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#eadfcf',
    padding: 16,
    textAlignVertical: 'top',
    marginBottom: 18,
    color: THEME_COLORS.textPrimary,
  },
});
