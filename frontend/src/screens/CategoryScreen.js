import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import Loading from '../components/Loading';
import NovelCard from '../components/NovelCard';
import { fetchCategoryShelf, selectCategoryShelfEntry } from '../store/catalogSlice';
import { THEME_COLORS } from '../utils/constants';

export default function CategoryScreen({ navigation, route }) {
  const dispatch = useDispatch();
  const { categoryId, categoryName } = route.params;
  const categoryEntry = useSelector((state) => selectCategoryShelfEntry(state, categoryId));

  useEffect(() => {
    dispatch(fetchCategoryShelf(categoryId)).catch(() => undefined);
  }, [categoryId, dispatch]);

  if (categoryEntry.status === 'loading' && categoryEntry.items.length === 0) {
    return <Loading message="Đang tải danh mục..." />;
  }

  if (categoryEntry.error && categoryEntry.items.length === 0) {
    return <ErrorState message={categoryEntry.error} onRetry={() => dispatch(fetchCategoryShelf(categoryId))} />;
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{categoryName}</Text>
      {categoryEntry.items.length === 0 ? (
        <EmptyState
          description="Chưa có truyện nào trong thể loại này."
          title="Danh mục còn trống"
        />
      ) : null}

      {categoryEntry.items.map((novel) => (
        <NovelCard
          compact
          key={novel.id}
          novel={novel}
          onPress={() =>
            navigation.navigate('NovelDetail', {
              novelId: novel.id,
              novelTitle: novel.title,
            })
          }
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: THEME_COLORS.textPrimary,
    marginBottom: 20,
  },
});
