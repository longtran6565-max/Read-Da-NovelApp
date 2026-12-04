import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { FONT_FAMILIES, THEME_COLORS } from '../utils/constants';

export default function Loading({ message = 'Đang tải dữ liệu...' }) {
  return (
    <View style={styles.container}>
      <View style={styles.ring}>
        <ActivityIndicator color={THEME_COLORS.accentDeep} size="large" />
      </View>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: THEME_COLORS.surface,
    borderWidth: 1,
    borderColor: THEME_COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: {
    marginTop: 18,
    color: THEME_COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.body,
    fontSize: 15,
    letterSpacing: 0.2,
  },
});
