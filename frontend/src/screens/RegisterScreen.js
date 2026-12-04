import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import AppButton from '../components/AppButton';
import useAuth from '../hooks/useAuth';
import { FONT_FAMILIES, THEME_COLORS } from '../utils/constants';
import {
  validateEmail,
  validatePassword,
  validatePasswordConfirmation,
  validateRequired,
} from '../utils/validators';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleRegister = async () => {
    const errors = [
      validateRequired(form.fullName),
      validateEmail(form.email),
      validatePassword(form.password),
      validatePasswordConfirmation(form.password, form.confirmPassword),
    ].filter(Boolean);

    if (errors.length > 0) {
      Alert.alert('Thông tin chưa hợp lệ', errors[0]);
      return;
    }

    try {
      setLoading(true);
      await register({
        fullName: form.fullName,
        email: form.email,
        password: form.password,
      });
    } catch (error) {
      Alert.alert('Đăng ký thất bại', error.response?.data?.message || 'Vui lòng thử lại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>Create Your Shelf</Text>
          <Text style={styles.title}>Tạo tài khoản để lưu lịch sử, đánh dấu yêu thích và tải offline.</Text>
          <Text style={styles.subtitle}>
            Thư viện sẽ bắt đầu gọn gàng hơn ngay từ chương đầu tiên bạn mở.
          </Text>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.label}>Họ tên</Text>
          <TextInput
            onChangeText={(value) => handleChange('fullName', value)}
            placeholder="Nguyễn Văn A"
            placeholderTextColor="#8c8175"
            style={styles.input}
            value={form.fullName}
          />

          <Text style={styles.label}>Email</Text>
          <TextInput
            autoCapitalize="none"
            keyboardType="email-address"
            onChangeText={(value) => handleChange('email', value)}
            placeholder="you@example.com"
            placeholderTextColor="#8c8175"
            style={styles.input}
            value={form.email}
          />

          <Text style={styles.label}>Mật khẩu</Text>
          <TextInput
            onChangeText={(value) => handleChange('password', value)}
            placeholder="Ít nhất 8 ký tự"
            placeholderTextColor="#8c8175"
            secureTextEntry
            style={styles.input}
            value={form.password}
          />

          <Text style={styles.label}>Nhập lại mật khẩu</Text>
          <TextInput
            onChangeText={(value) => handleChange('confirmPassword', value)}
            placeholder="Nhập lại mật khẩu"
            placeholderTextColor="#8c8175"
            secureTextEntry
            style={styles.input}
            value={form.confirmPassword}
          />

          <AppButton loading={loading} onPress={handleRegister} title="Mở tài khoản đọc" />

          <Pressable onPress={() => navigation.goBack()} style={styles.switchRow}>
            <Text style={styles.switchText}>Đã có tài khoản?</Text>
            <Text style={styles.switchLink}> Quay lại đăng nhập</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME_COLORS.dark,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  hero: {
    marginBottom: 22,
  },
  eyebrow: {
    color: '#b9c9c1',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  title: {
    marginTop: 12,
    color: '#f8f4ee',
    fontFamily: FONT_FAMILIES.display,
    fontSize: 38,
    lineHeight: 44,
  },
  subtitle: {
    marginTop: 12,
    color: '#b7aea4',
    fontSize: 15,
    lineHeight: 24,
  },
  formCard: {
    backgroundColor: THEME_COLORS.paper,
    borderRadius: 30,
    padding: 22,
  },
  label: {
    color: THEME_COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.2,
    marginBottom: 8,
  },
  input: {
    backgroundColor: THEME_COLORS.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: THEME_COLORS.border,
    paddingHorizontal: 16,
    paddingVertical: 15,
    marginBottom: 16,
    color: THEME_COLORS.textPrimary,
  },
  switchRow: {
    marginTop: 18,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  switchText: {
    color: THEME_COLORS.textSecondary,
  },
  switchLink: {
    color: THEME_COLORS.accentDeep,
    fontWeight: '700',
  },
});
