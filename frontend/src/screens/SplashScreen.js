import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { APP_NAME, THEME_COLORS } from '../utils/constants';

export default function SplashScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>Phòng đọc riêng của bạn</Text>
      <Text style={styles.title}>{APP_NAME}</Text>
      <ActivityIndicator color={THEME_COLORS.accentMuted} size="large" style={styles.loader} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  eyebrow: {
    color: '#d8c4a5',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    color: '#fffaf2',
  },
  loader: {
    marginTop: 28,
  },
});

