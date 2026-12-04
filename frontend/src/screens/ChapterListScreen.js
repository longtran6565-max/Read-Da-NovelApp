import React, { useEffect } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

import AppButton from '../components/AppButton';
import ErrorState from '../components/ErrorState';
import Loading from '../components/Loading';
import { fetchChapterList, selectChapterListEntry } from '../store/catalogSlice';
import {
  fetchDownloads,
  toggleChapterDownload,
} from '../store/librarySlice';
import { THEME_COLORS } from '../utils/constants';

export default function ChapterListScreen({ navigation, route }) {
  const dispatch = useDispatch();
  const { novelId, novelTitle } = route.params;
  const chapterEntry = useSelector((state) => selectChapterListEntry(state, novelId));
  const downloadedMap = useSelector((state) => state.library.downloads.chapterIdMap);
  const pendingMap = useSelector((state) => state.library.downloads.pendingChapterIds);

  useEffect(() => {
    dispatch(fetchChapterList(novelId)).catch(() => undefined);
    dispatch(fetchDownloads()).catch(() => undefined);
  }, [dispatch, novelId]);

  if (chapterEntry.status === 'loading' && chapterEntry.items.length === 0) {
    return <Loading message="Đang tải danh sách chương..." />;
  }

  if (chapterEntry.error && chapterEntry.items.length === 0) {
    return <ErrorState message={chapterEntry.error} onRetry={() => dispatch(fetchChapterList(novelId))} />;
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{novelTitle}</Text>
      {chapterEntry.items.map((chapter) => {
        const isDownloaded = Boolean(downloadedMap[chapter.id]);
        const isPending = Boolean(pendingMap[chapter.id]);

        return (
          <View key={chapter.id} style={styles.row}>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('Reader', {
                  chapterId: chapter.id,
                  novelId,
                  novelTitle,
                })
              }
              style={styles.info}
            >
              <Text style={styles.chapterTitle}>{chapter.title}</Text>
              <Text style={styles.chapterMeta}>Chương {chapter.chapterNumber}</Text>
            </TouchableOpacity>
            <View style={styles.actionGroup}>
              <AppButton
                onPress={() =>
                  navigation.navigate('Reader', {
                    chapterId: chapter.id,
                    novelId,
                    novelTitle,
                  })
                }
                style={styles.smallButton}
                title="Đọc"
              />
              <AppButton
                loading={isPending}
                onPress={async () => {
                  try {
                    const result = await dispatch(
                      toggleChapterDownload({
                        chapter,
                        novelId,
                        novelTitle,
                      }),
                    ).unwrap();

                    if (result.mode === 'added') {
                      Alert.alert('Tải offline', 'Chương đã được lưu để đọc offline.');
                    }
                  } catch (requestError) {
                    Alert.alert('Không thể tải chương', requestError || 'Vui lòng thử lại');
                  }
                }}
                style={styles.smallButton}
                title={isDownloaded ? 'Xóa' : 'Tải'}
                variant="secondary"
              />
            </View>
          </View>
        );
      })}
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
  row: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eadfcf',
  },
  info: {
    marginBottom: 12,
  },
  chapterTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME_COLORS.textPrimary,
  },
  chapterMeta: {
    marginTop: 4,
    color: THEME_COLORS.textSecondary,
  },
  actionGroup: {
    flexDirection: 'row',
    gap: 10,
  },
  smallButton: {
    flex: 1,
    minHeight: 44,
  },
});
