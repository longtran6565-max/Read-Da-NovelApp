import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function ReaderToolbar({
  darkMode,
  onToggleTheme,
  onDecreaseFont,
  onIncreaseFont,
  onPrevious,
  onNext,
}) {
  const iconColor = darkMode ? '#efe8db' : '#2a241f';

  return (
    <View style={[styles.container, darkMode && styles.darkContainer]}>
      <Pressable onPress={onPrevious} style={styles.iconButton}>
        <Ionicons color={iconColor} name="chevron-back-outline" size={22} />
      </Pressable>
      <Pressable onPress={onDecreaseFont} style={styles.iconButton}>
        <Text style={[styles.fontAction, darkMode && styles.darkText]}>A-</Text>
      </Pressable>
      <Pressable onPress={onToggleTheme} style={styles.iconButton}>
        <Ionicons color={iconColor} name={darkMode ? 'sunny-outline' : 'moon-outline'} size={20} />
      </Pressable>
      <Pressable onPress={onIncreaseFont} style={styles.iconButton}>
        <Text style={[styles.fontAction, darkMode && styles.darkText]}>A+</Text>
      </Pressable>
      <Pressable onPress={onNext} style={styles.iconButton}>
        <Ionicons color={iconColor} name="chevron-forward-outline" size={22} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 8,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
  },
  darkContainer: {
    backgroundColor: 'rgba(18,20,23,0.92)',
    borderColor: 'rgba(255,255,255,0.08)',
  },
  iconButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 21,
  },
  fontAction: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2a241f',
  },
  darkText: {
    color: '#efe8db',
  },
});
