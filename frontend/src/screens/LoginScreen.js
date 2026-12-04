import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import AppButton from '../components/AppButton';
import useAuth from '../hooks/useAuth';
import { FONT_FAMILIES, THEME_COLORS } from '../utils/constants';
import { validateEmail, validatePassword } from '../utils/validators';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [form, setForm] = useState({
    email: 'user@novelapp.com',
    password: 'User@123',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleLogin = async () => {
    const emailError = validateEmail(form.email);
    const passwordError = validatePassword(form.password);

    if (emailError || passwordError) {
      Alert.alert('Thông tin chưa hợp lệ', emailError || passwordError);
      return;
    }

    try {
      setLoading(true);
      await login(form);
    } catch (error) {
      Alert.alert('Đăng nhập thất bại', error.response?.data?.message || 'Vui lòng thử lại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <View style={styles.hero}>
        <View style={styles.heroOrbLarge} />
        <View style={styles.heroOrbSmall} />
        <Text style={styles.eyebrow}>Private Reading Room</Text>
        <Text style={styles.title}>Đăng nhập để trở lại chiếc ghế đọc quen thuộc của bạn.</Text>
        <Text style={styles.subtitle}>
          Tiếp tục lịch sử đang dở, đồng bộ các chương đã lưu và giữ trọn nhịp đọc từ lần trước.
        </Text>
      </View>

      <View style={styles.formCard}>
        <View style={styles.formHeader}>
          <Text style={styles.formEyebrow}>Tài khoản đọc</Text>
          <Text style={styles.formTitle}>Vào thư viện của bạn</Text>
        </View>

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
          placeholder="Nhập mật khẩu"
          placeholderTextColor="#8c8175"
          secureTextEntry
          style={styles.input}
          value={form.password}
        />

        <View style={styles.credentialHint}>
          <Text style={styles.credentialHintText}>Demo: user@novelapp.com / User@123</Text>
        </View>

        <AppButton loading={loading} onPress={handleLogin} title="Bước vào phòng đọc" />

        <Pressable onPress={() => navigation.navigate('Register')} style={styles.switchRow}>
          <Text style={styles.switchText}>Chưa có tài khoản?</Text>
          <Text style={styles.switchLink}> Tạo mới ngay</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME_COLORS.dark,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  hero: {
    position: 'relative',
    paddingHorizontal: 8,
    marginBottom: 28,
  },
  heroOrbLarge: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(145, 169, 159, 0.12)',
    top: -90,
    right: -30,
  },
  heroOrbSmall: {
    position: 'absolute',
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(248, 244, 238, 0.08)',
    top: -10,
    left: -8,
  },
  eyebrow: {
    color: '#b9c9c1',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  title: {
    marginTop: 14,
    color: '#f8f4ee',
    fontFamily: FONT_FAMILIES.display,
    fontSize: 40,
    lineHeight: 46,
  },
  subtitle: {
    marginTop: 14,
    color: '#b7aea4',
    fontSize: 15,
    lineHeight: 24,
    maxWidth: '92%',
  },
  formCard: {
    backgroundColor: THEME_COLORS.paper,
    borderRadius: 30,
    padding: 22,
  },
  formHeader: {
    marginBottom: 18,
  },
  formEyebrow: {
    color: THEME_COLORS.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  formTitle: {
    marginTop: 8,
    color: THEME_COLORS.textPrimary,
    fontFamily: FONT_FAMILIES.display,
    fontSize: 28,
    lineHeight: 32,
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
  credentialHint: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: '#ece5da',
    marginBottom: 18,
  },
  credentialHintText: {
    color: '#6a5e53',
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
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
