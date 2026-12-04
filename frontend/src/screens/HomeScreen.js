import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

import ErrorState from '../components/ErrorState';
import Loading from '../components/Loading';
import NovelCard from '../components/NovelCard';
import { fetchHomeFeed, selectHomeData } from '../store/catalogSlice';
import { FONT_FAMILIES, THEME_COLORS, getNovelStatusLabel } from '../utils/constants';

function SectionHeader({ title, helper }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {helper ? <Text style={styles.sectionHelper}>{helper}</Text> : null}
    </View>
  );
}

function ShelfSection({ title, helper, data, onPressNovel }) {
  if (!data.length) {
    return null;
  }

  return (
    <View style={styles.section}>
      <SectionHeader helper={helper} title={title} />
      <FlatList
        contentContainerStyle={styles.shelfContent}
        data={data}
        horizontal
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <NovelCard novel={item} onPress={() => onPressNovel(item)} />}
        showsHorizontalScrollIndicator={false}
      />
    </View>
  );
}

export default function HomeScreen({ navigation }) {
  const dispatch = useDispatch();
  const homeData = useSelector(selectHomeData);
  const homeStatus = useSelector((state) => state.catalog.home.status);
  const homeError = useSelector((state) => state.catalog.home.error);
  const [refreshing, setRefreshing] = useState(false);

  const fetchHomeData = useCallback(async () => {
    await dispatch(fetchHomeFeed()).unwrap();
  }, [dispatch]);

  useEffect(() => {
    fetchHomeData().catch(() => undefined);
  }, [fetchHomeData]);

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      await fetchHomeData();
    } finally {
      setRefreshing(false);
    }
  };

  const openNovel = (novel) => {
    navigation.navigate('NovelDetail', {
      novelId: novel.id,
      novelTitle: novel.title,
    });
  };

  const featuredLead = homeData.featured[0];
  const featuredShelf = homeData.featured.slice(1);

  if (homeStatus === 'loading' && homeData.featured.length === 0) {
    return <Loading message="Đang chuẩn bị thư viện..." />;
  }

  if (homeError && homeData.featured.length === 0) {
    return <ErrorState message={homeError} onRetry={fetchHomeData} />;
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl
          onRefresh={handleRefresh}
          refreshing={refreshing}
          tintColor={THEME_COLORS.accentDeep}
        />
      }
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.eyebrow}>Read Da Library</Text>
        <Text style={styles.title}>Chọn một truyện để mở đúng buổi đọc hôm nay.</Text>
        <Text style={styles.subtitle}>
          Tập trung vào bìa sách, chương mới và những tựa bạn có thể quay lại ngay.
        </Text>
      </View>

      {featuredLead ? (
        <Pressable onPress={() => openNovel(featuredLead)} style={styles.featuredCard}>
          <View style={styles.featuredBody}>
            <Text style={styles.featuredLabel}>Nổi bật hôm nay</Text>
            <Text numberOfLines={2} style={styles.featuredTitle}>
              {featuredLead.title}
            </Text>
            <Text numberOfLines={1} style={styles.featuredAuthor}>
              {featuredLead.author}
            </Text>
            <Text numberOfLines={3} style={styles.featuredDescription}>
              {featuredLead.description}
            </Text>
            <View style={styles.featuredMetaRow}>
              <Text style={styles.featuredMeta}>{getNovelStatusLabel(featuredLead.status)}</Text>
              <Text style={styles.featuredMeta}>★ {Number(featuredLead.averageRating || 0).toFixed(1)}</Text>
            </View>
          </View>

          <Image source={{ uri: featuredLead.coverImage }} style={styles.featuredCover} />
        </Pressable>
      ) : null}

      <View style={styles.section}>
        <SectionHeader helper="Đi thẳng vào một nhịp đọc cụ thể." title="Kệ thể loại" />
        <View style={styles.categoryGrid}>
          {homeData.categories.map((category) => (
            <TouchableOpacity
              key={category.id}
              onPress={() =>
                navigation.navigate('Category', {
                  categoryId: category.id,
                  categoryName: category.name,
                })
              }
              style={styles.categoryChip}
            >
              <Text style={styles.categoryChipText}>{category.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ShelfSection
        data={featuredShelf.length ? featuredShelf : homeData.featured}
        helper="Các tựa đang có lực đọc tốt."
        onPressNovel={openNovel}
        title="Truyện nổi bật"
      />

      <ShelfSection
        data={homeData.latest}
        helper="Ưu tiên cho người đang theo dõi truyện dài."
        onPressNovel={openNovel}
        title="Mới cập nhật"
      />

      <ShelfSection
        data={homeData.popular}
        helper="Những truyện được quay lại nhiều nhất."
        onPressNovel={openNovel}
        title="Đọc nhiều"
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 20,
    paddingBottom: 120,
  },
  header: {
    paddingHorizontal: 20,
  },
  eyebrow: {
    color: THEME_COLORS.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  title: {
    marginTop: 10,
    color: THEME_COLORS.textPrimary,
    fontFamily: FONT_FAMILIES.display,
    fontSize: 32,
    lineHeight: 36,
  },
  subtitle: {
    marginTop: 10,
    color: THEME_COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    maxWidth: '92%',
  },
  featuredCard: {
    marginTop: 18,
    marginHorizontal: 20,
    padding: 14,
    borderRadius: 22,
    backgroundColor: THEME_COLORS.surface,
    borderWidth: 1,
    borderColor: THEME_COLORS.border,
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  featuredBody: {
    flex: 1,
    paddingRight: 14,
    justifyContent: 'space-between',
  },
  featuredLabel: {
    color: THEME_COLORS.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  featuredTitle: {
    marginTop: 8,
    color: THEME_COLORS.textPrimary,
    fontFamily: FONT_FAMILIES.display,
    fontSize: 28,
    lineHeight: 31,
  },
  featuredAuthor: {
    marginTop: 6,
    color: THEME_COLORS.textSecondary,
    fontSize: 13,
  },
  featuredDescription: {
    marginTop: 10,
    color: THEME_COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 20,
  },
  featuredMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  featuredMeta: {
    marginRight: 12,
    color: THEME_COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
  featuredCover: {
    width: 106,
    height: 152,
    borderRadius: 14,
    backgroundColor: THEME_COLORS.surfaceMuted,
  },
  section: {
    marginTop: 26,
  },
  sectionHeader: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    color: THEME_COLORS.textPrimary,
    fontFamily: FONT_FAMILIES.body,
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 28,
  },
  sectionHelper: {
    marginTop: 4,
    color: THEME_COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: THEME_COLORS.surface,
    borderWidth: 1,
    borderColor: THEME_COLORS.border,
    marginRight: 8,
    marginBottom: 8,
  },
  categoryChipText: {
    color: THEME_COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  shelfContent: {
    paddingHorizontal: 20,
  },
});
