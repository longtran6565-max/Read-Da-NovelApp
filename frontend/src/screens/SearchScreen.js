import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

import AppButton from '../components/AppButton';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import Loading from '../components/Loading';
import NovelCard from '../components/NovelCard';
import {
  fetchCategories,
  runNovelSearch,
  selectCategoryItems,
  selectSearchFilters,
  selectSearchResults,
  setSearchFilters,
} from '../store/catalogSlice';
import { FONT_FAMILIES, NOVEL_STATUS_OPTIONS, SORT_OPTIONS, THEME_COLORS } from '../utils/constants';

function FilterChip({ label, active, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.filterChip, active && styles.filterChipActive]}>
      <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function SearchScreen({ navigation }) {
  const dispatch = useDispatch();
  const filters = useSelector(selectSearchFilters);
  const categories = useSelector(selectCategoryItems);
  const results = useSelector(selectSearchResults);
  const searchStatus = useSelector((state) => state.catalog.search.status);
  const searchError = useSelector((state) => state.catalog.search.error);
  const hasSearched = useSelector((state) => state.catalog.search.hasSearched);

  useEffect(() => {
    if (!categories.length) {
      dispatch(fetchCategories()).catch(() => undefined);
    }
  }, [categories.length, dispatch]);

  const handleSearch = async () => {
    await dispatch(runNovelSearch()).unwrap();
  };

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.eyebrow}>Search</Text>
      <Text style={styles.title}>Tìm truyện nhanh và lọc gọn.</Text>

      <TextInput
        onChangeText={(value) => dispatch(setSearchFilters({ keyword: value }))}
        placeholder="Tên truyện, tác giả..."
        placeholderTextColor="#8a8177"
        style={styles.searchInput}
        value={filters.keyword}
      />

      <View style={styles.filterPanel}>
        <View style={styles.filterSection}>
          <Text style={styles.filterTitle}>Thể loại</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <FilterChip
              active={filters.categoryId === ''}
              label="Tất cả"
              onPress={() => dispatch(setSearchFilters({ categoryId: '' }))}
            />
            {categories.map((category) => (
              <FilterChip
                key={category.id}
                active={filters.categoryId === category.id}
                label={category.name}
                onPress={() => dispatch(setSearchFilters({ categoryId: category.id }))}
              />
            ))}
          </ScrollView>
        </View>

        <View style={styles.filterSection}>
          <Text style={styles.filterTitle}>Trạng thái</Text>
          <View style={styles.wrapRow}>
            {NOVEL_STATUS_OPTIONS.map((option) => (
              <FilterChip
                key={option.label}
                active={filters.status === option.value}
                label={option.label}
                onPress={() => dispatch(setSearchFilters({ status: option.value }))}
              />
            ))}
          </View>
        </View>

        <View style={styles.filterSection}>
          <Text style={styles.filterTitle}>Sắp xếp</Text>
          <View style={styles.wrapRow}>
            {SORT_OPTIONS.map((option) => (
              <FilterChip
                key={option.label}
                active={filters.sortBy === option.value}
                label={option.label}
                onPress={() => dispatch(setSearchFilters({ sortBy: option.value }))}
              />
            ))}
          </View>
        </View>
      </View>

      <AppButton onPress={handleSearch} title="Lọc kết quả" />

      <View style={styles.resultHeader}>
        <Text style={styles.resultTitle}>Kết quả</Text>
        <Text style={styles.resultCount}>{results.length} truyện</Text>
      </View>

      {searchStatus === 'loading' ? <Loading message="Đang lật qua các kệ truyện..." /> : null}
      {searchError && searchStatus !== 'loading' ? (
        <ErrorState message={searchError} onRetry={handleSearch} />
      ) : null}
      {hasSearched && searchStatus !== 'loading' && !searchError && results.length === 0 ? (
        <EmptyState
          description="Thử đổi từ khóa hoặc nới bộ lọc để nhìn thấy nhiều truyện hơn."
          title="Chưa có kết quả phù hợp"
        />
      ) : null}

      {searchStatus !== 'loading' && !searchError
        ? results.map((item) => (
            <View key={item.id} style={styles.resultCard}>
              <NovelCard
                compact
                novel={item}
                onPress={() =>
                  navigation.navigate('NovelDetail', {
                    novelId: item.id,
                    novelTitle: item.title,
                  })
                }
              />
            </View>
          ))
        : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 120,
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
    maxWidth: '90%',
  },
  searchInput: {
    marginTop: 18,
    paddingHorizontal: 16,
    paddingVertical: 15,
    borderRadius: 18,
    backgroundColor: THEME_COLORS.surface,
    borderWidth: 1,
    borderColor: THEME_COLORS.border,
    color: THEME_COLORS.textPrimary,
  },
  filterPanel: {
    marginTop: 18,
    padding: 16,
    borderRadius: 20,
    backgroundColor: THEME_COLORS.surface,
    borderWidth: 1,
    borderColor: THEME_COLORS.border,
  },
  filterSection: {
    marginBottom: 14,
  },
  filterTitle: {
    marginBottom: 10,
    color: THEME_COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: THEME_COLORS.paper,
    borderWidth: 1,
    borderColor: THEME_COLORS.border,
    marginRight: 8,
    marginBottom: 8,
  },
  filterChipActive: {
    backgroundColor: THEME_COLORS.accentSoft,
    borderColor: '#b8c9c0',
  },
  filterChipText: {
    color: THEME_COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: THEME_COLORS.accentDeep,
  },
  resultHeader: {
    marginTop: 24,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  resultTitle: {
    color: THEME_COLORS.textPrimary,
    fontFamily: FONT_FAMILIES.body,
    fontSize: 22,
    fontWeight: '700',
  },
  resultCount: {
    color: THEME_COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  resultCard: {
    marginBottom: 12,
  },
});
