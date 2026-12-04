import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { FONT_FAMILIES, THEME_COLORS } from '../utils/constants';

export default function AppButton({
  title,
  onPress,
  disabled,
  loading,
  variant = 'primary',
  style,
}) {
  const secondary = variant === 'secondary';

  return (
    <Pressable
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        secondary ? styles.secondaryButton : styles.primaryButton,
        pressed && !disabled && !loading && styles.buttonPressed,
        disabled && styles.buttonDisabled,
        style,
      ]}
    >
      <View style={styles.inner}>
        {loading ? (
          <ActivityIndicator color={secondary ? THEME_COLORS.accentDeep : '#f8f4ee'} />
        ) : (
          <Text style={[styles.title, secondary ? styles.secondaryTitle : styles.primaryTitle]}>
            {title}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    borderRadius: 18,
    paddingHorizontal: 22,
    justifyContent: 'center',
  },
  inner: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
  },
  primaryButton: {
    backgroundColor: THEME_COLORS.accentDeep,
    shadowColor: THEME_COLORS.accentDeep,
    shadowOpacity: 0.16,
    shadowRadius: 18,
    shadowOffset: {
      width: 0,
      height: 10,
    },
    elevation: 3,
  },
  secondaryButton: {
    backgroundColor: THEME_COLORS.surface,
    borderWidth: 1,
    borderColor: THEME_COLORS.border,
  },
  buttonPressed: {
    transform: [{ scale: 0.985 }],
  },
  buttonDisabled: {
    opacity: 0.58,
  },
  title: {
    fontFamily: FONT_FAMILIES.body,
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  primaryTitle: {
    color: '#f8f4ee',
  },
  secondaryTitle: {
    color: THEME_COLORS.accentDeep,
  },
});
