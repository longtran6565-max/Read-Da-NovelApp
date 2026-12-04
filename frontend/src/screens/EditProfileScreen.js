import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { useDispatch } from 'react-redux';

import userApi from '../api/userApi';
import AppButton from '../components/AppButton';
import useAuth from '../hooks/useAuth';
import { fetchProfileDashboard } from '../store/profileSlice';
import { THEME_COLORS } from '../utils/constants';

export default function EditProfileScreen({ navigation }) {
  const dispatch = useDispatch();
  const { refreshProfile, user } = useAuth();
  const [form, setForm] = useState({
    fullName: '',
    avatar: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setForm({
      fullName: user?.fullName || '',
      avatar: user?.avatar || '',
    });
  }, [user]);

  const handleSave = async () => {
    try {
      setLoading(true);
      await userApi.updateProfile({
        ...form,
        avatar: form.avatar.trim() || null,
      });
      await refreshProfile();
      await dispatch(fetchProfileDashboard()).unwrap();
      navigation.goBack();
    } catch (requestError) {
      Alert.alert('Thông báo', requestError.response?.data?.message || 'Không thể cập nhật hồ sơ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.label}>Họ tên</Text>
      <TextInput
        onChangeText={(value) => setForm((prev) => ({ ...prev, fullName: value }))}
        placeholder="Tên hiển thị"
        placeholderTextColor="#8a7f72"
        style={styles.input}
        value={form.fullName}
      />

      <Text style={styles.label}>Avatar URL</Text>
      <TextInput
        autoCapitalize="none"
        onChangeText={(value) => setForm((prev) => ({ ...prev, avatar: value }))}
        placeholder="https://..."
        placeholderTextColor="#8a7f72"
        style={styles.input}
        value={form.avatar}
      />

      <AppButton loading={loading} onPress={handleSave} title="Lưu thay đổi" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME_COLORS.textPrimary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fffaf2',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#eadfcf',
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 18,
    color: THEME_COLORS.textPrimary,
  },
});
