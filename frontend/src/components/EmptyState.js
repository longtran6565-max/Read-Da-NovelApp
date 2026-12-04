import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import AppButton from './AppButton';
import { FONT_FAMILIES, THEME_COLORS } from '../utils/constants';

export default function EmptyState({ title, description, actionLabel, onAction }) {
  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>Khoảng trống tạm thời</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      {actionLabel && onAction ? (
        <AppButton title={actionLabel} onPress={onAction} style={styles.button} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 30,
    paddingHorizontal: 22,
    alignItems: 'center',
    backgroundColor: THEME_COLORS.surface,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: THEME_COLORS.border,
  },
  eyebrow: {
    color: THEME_COLORS.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  title: {
    marginTop: 12,
    fontFamily: FONT_FAMILIES.display,
    fontSize: 28,
    lineHeight: 34,
    color: THEME_COLORS.textPrimary,
    textAlign: 'center',
  },
  description: {
    marginTop: 10,
    fontSize: 15,
    color: THEME_COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 23,
  },
  button: {
    marginTop: 20,
    alignSelf: 'stretch',
  },
});
