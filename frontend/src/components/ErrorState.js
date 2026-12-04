import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import AppButton from './AppButton';
import { FONT_FAMILIES, THEME_COLORS } from '../utils/constants';

export default function ErrorState({ message, onRetry }) {
  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>Mất kết nối nhịp đọc</Text>
      <Text style={styles.title}>Có lỗi xảy ra</Text>
      <Text style={styles.message}>{message}</Text>
      {onRetry ? <AppButton title="Thử lại" onPress={onRetry} style={styles.button} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 30,
    paddingHorizontal: 22,
    alignItems: 'center',
    backgroundColor: '#fbf5f2',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: '#ebd3cc',
  },
  eyebrow: {
    color: THEME_COLORS.danger,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  title: {
    marginTop: 10,
    fontFamily: FONT_FAMILIES.display,
    fontSize: 28,
    lineHeight: 34,
    color: THEME_COLORS.textPrimary,
  },
  message: {
    marginTop: 10,
    textAlign: 'center',
    color: THEME_COLORS.textSecondary,
    lineHeight: 23,
  },
  button: {
    marginTop: 20,
    alignSelf: 'stretch',
  },
});
