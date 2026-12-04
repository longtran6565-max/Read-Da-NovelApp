import React, { useEffect } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import Loading from '../components/Loading';
import NovelCard from '../components/NovelCard';
import {
  fetchFavorites,
  selectFavoriteError,
  selectFavoriteItems,
  selectFavoriteStatus,
  toggleFavorite,
} from '../store/librarySlice';
import { FONT_FAMILIES, THEME_COLORS } from '../utils/constants';

export default function FavoriteScreen({ navigation }) {
  const dispatch = useDispatch();
  const favorites = useSelector(selectFavoriteItems);
  const status = useSelector(selectFavoriteStatus);
  const error = useSelector(selectFavoriteError);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      dispatch(fetchFavorites()).catch(() => undefined);
    });

    return unsubscribe;
  }, [dispatch, navigation]);

  const removeFavorite = async (novelId) => {
    try {
      await dispatch(toggleFavorite({ novelId })).unwrap();
    } catch (requestError) {
      Alert.alert('Thông báo', requestError || 'Không thể xóa yêu thích');
    }
  };

  if (status === 'loading' && favorites.length === 0) {
    return <Loading message="Đang mở kệ yêu thích..." />;
  }

  if (error && favorites.length === 0) {
    return <ErrorState message={error} onRetry={() => dispatch(fetchFavorites())} />;
  }

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.eyebrow}>Favorites</Text>
          <Text style={styles.title}>Kệ truyện muốn quay lại.</Text>
        </View>
        <View style={styles.countPill}>
          <Text style={styles.countText}>{favorites.length}</Text>
        </View>
      </View>

      <Text style={styles.subtitle}>
        Giữ lại những tác phẩm bạn muốn đọc tiếp hoặc lâu lâu mở lại từ đầu.
      </Text>

      {favorites.length === 0 ? (
        <EmptyState
          actionLabel="Khám phá truyện"
          description="Khi bạn đánh dấu yêu thích, truyện sẽ xuất hiện ở đây dưới dạng một kệ gọn gàng."
          onAction={() => navigation.navigate('Home')}
          title="Kệ này đang trống"
        />
      ) : null}

      {favorites.map((favorite) =>
        favorite.novel ? (
          <View key={favorite.id || favorite.novelId} style={styles.favoriteItem}>
            <NovelCard
              compact
              novel={favorite.novel}
              onPress={() =>
                navigation.navigate('NovelDetail', {
                  novelId: favorite.novel.id,
                  novelTitle: favorite.novel.title,
                })
              }
            />
            <TouchableOpacity onPress={() => removeFavorite(favorite.novelId)} style={styles.removeAction}>
              <Text style={styles.removeText}>Bỏ khỏi kệ</Text>
            </TouchableOpacity>
          </View>
        ) : null,
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 120,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  eyebrow: {
    color: THEME_COLORS.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  title: {
    marginTop: 8,
    color: THEME_COLORS.textPrimary,
    fontFamily: FONT_FAMILIES.display,
    fontSize: 30,
    lineHeight: 34,
  },
  subtitle: {
    marginTop: 10,
    marginBottom: 18,
    color: THEME_COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    maxWidth: '92%',
  },
  countPill: {
    minWidth: 34,
    height: 34,
    paddingHorizontal: 10,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME_COLORS.accentSoft,
  },
  countText: {
    color: THEME_COLORS.accentDeep,
    fontSize: 13,
    fontWeight: '700',
  },
  favoriteItem: {
    marginBottom: 12,
  },
  removeAction: {
    marginTop: 6,
    marginLeft: 4,
    alignSelf: 'flex-start',
  },
  removeText: {
    color: THEME_COLORS.danger,
    fontSize: 13,
    fontWeight: '700',
  },
});
