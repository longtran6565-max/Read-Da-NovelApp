import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { FONT_FAMILIES, THEME_COLORS, getNovelStatusLabel } from '../utils/constants';

export default function NovelCard({ novel, onPress, compact }) {
  const statusLabel = getNovelStatusLabel(novel.status);
  const chapterLabel = novel.chapterCount ? `${novel.chapterCount} chương` : 'Chi tiết truyện';

  return (
    <Pressable onPress={onPress} style={[styles.card, compact ? styles.compactCard : styles.shelfCard]}>
      <View style={styles.coverFrame}>
        <Image source={{ uri: novel.coverImage }} style={[styles.cover, compact && styles.compactCover]} />
        <View style={styles.coverBadge}>
          <Text style={styles.coverBadgeText}>{statusLabel}</Text>
        </View>
      </View>

      <View style={[styles.content, compact && styles.compactContent]}>
        <Text numberOfLines={compact ? 2 : 3} style={[styles.title, compact && styles.compactTitle]}>
          {novel.title}
        </Text>
        <Text numberOfLines={1} style={styles.author}>
          {novel.author}
        </Text>

        <View style={styles.metaRow}>
          <Text style={styles.metaPrimary}>★ {Number(novel.averageRating || 0).toFixed(1)}</Text>
          <Text numberOfLines={1} style={styles.metaSecondary}>
            {chapterLabel}
          </Text>
        </View>

        {compact ? <Text style={styles.inlineAction}>Mở tác phẩm</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: THEME_COLORS.surface,
    borderWidth: 1,
    borderColor: THEME_COLORS.border,
  },
  shelfCard: {
    width: 156,
    marginRight: 14,
    padding: 10,
    borderRadius: 20,
  },
  compactCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: 20,
    padding: 12,
  },
  coverFrame: {
    position: 'relative',
  },
  cover: {
    width: '100%',
    height: 212,
    borderRadius: 14,
    backgroundColor: THEME_COLORS.surfaceMuted,
  },
  compactCover: {
    width: 86,
    height: 124,
  },
  coverBadge: {
    position: 'absolute',
    left: 8,
    bottom: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(19, 17, 15, 0.76)',
  },
  coverBadgeText: {
    color: '#f8f4ee',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  content: {
    flex: 1,
    marginTop: 10,
  },
  compactContent: {
    marginTop: 0,
    marginLeft: 14,
    minHeight: 124,
    justifyContent: 'space-between',
  },
  title: {
    color: THEME_COLORS.textPrimary,
    fontFamily: FONT_FAMILIES.body,
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
  },
  compactTitle: {
    fontSize: 18,
    lineHeight: 24,
  },
  author: {
    marginTop: 5,
    color: THEME_COLORS.textSecondary,
    fontSize: 13,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 9,
  },
  metaPrimary: {
    color: THEME_COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
  metaSecondary: {
    color: THEME_COLORS.textSecondary,
    fontSize: 12,
  },
  inlineAction: {
    marginTop: 10,
    color: THEME_COLORS.accentDeep,
    fontSize: 13,
    fontWeight: '700',
  },
});
