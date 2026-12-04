import React, { useEffect, useRef } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';

import historyApi from '../api/historyApi';
import Loading from '../components/Loading';
import ReaderToolbar from '../components/ReaderToolbar';
import useReaderSettings from '../hooks/useReaderSettings';
import { fetchChapterDetail, selectChapterDetailEntry } from '../store/catalogSlice';
import { saveChapterOffline, selectIsChapterPending } from '../store/librarySlice';
import { saveLocalReadingProgress } from '../services/offlineStorage';
import { THEME_COLORS } from '../utils/constants';

export default function ReaderScreen({ navigation, route }) {
  const dispatch = useDispatch();
  const { chapterId, novelId } = route.params;
  const { settings, background, setDarkMode, setFontSize } = useReaderSettings();
  const chapterEntry = useSelector((state) => selectChapterDetailEntry(state, chapterId));
  const chapter = chapterEntry.data;
  const downloadPending = useSelector((state) => selectIsChapterPending(state, chapterId));
  const scrollOffsetRef = useRef(0);
  const contentHeightRef = useRef(1);
  const layoutHeightRef = useRef(1);

  const persistProgress = async (currentChapter) => {
    if (!currentChapter) {
      return;
    }

    const progressPercent = Math.min(
      Math.round((scrollOffsetRef.current / Math.max(contentHeightRef.current - layoutHeightRef.current, 1)) * 100),
      100,
    );

    const payload = {
      novelId: currentChapter.novelId,
      chapterId: currentChapter.id,
      lastReadPosition: Math.round(scrollOffsetRef.current),
      progressPercent: Number.isFinite(progressPercent) ? Math.max(progressPercent, 0) : 0,
    };

    await saveLocalReadingProgress(payload);

    try {
      await historyApi.saveHistory(payload);
    } catch (_error) {
      // Keep local progress even if remote history sync fails.
    }
  };

  useEffect(() => {
    dispatch(fetchChapterDetail(chapterId)).catch(() => undefined);
  }, [chapterId, dispatch]);

  useEffect(() => {
    return () => {
      persistProgress(chapter).catch(() => undefined);
    };
  }, [chapter]);

  const changeChapter = async (nextChapterId) => {
    if (!nextChapterId) {
      Alert.alert('Thông báo', 'Không có chương phù hợp để chuyển.');
      return;
    }

    await persistProgress(chapter);
    navigation.replace('Reader', {
      chapterId: nextChapterId,
      novelId,
      novelTitle: route.params.novelTitle,
    });
  };

  const handleSaveOffline = async () => {
    if (!chapter) {
      return;
    }

    try {
      const result = await dispatch(
        saveChapterOffline({
          chapter,
          novelId: chapter.novelId || novelId,
          novelTitle: chapter.novel?.title || route.params.novelTitle,
        }),
      ).unwrap();

      if (result.mode === 'unchanged') {
        Alert.alert('Thông báo', 'Chương này đã có sẵn offline.');
        return;
      }

      Alert.alert('Tải offline', 'Chương đã được lưu để đọc khi không có mạng.');
    } catch (requestError) {
      Alert.alert('Thông báo', requestError || 'Không thể tải chương offline.');
    }
  };

  if (chapterEntry.status === 'loading' && !chapter) {
    return <Loading message="Đang mở chương..." />;
  }

  if (chapterEntry.error || !chapter) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{chapterEntry.error || 'Không có dữ liệu chương'}</Text>
        <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>Quay lại</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: background.background }]}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.headerButton}>
          <Ionicons color={background.text} name="chevron-back-outline" size={22} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text numberOfLines={1} style={[styles.headerTitle, { color: background.text }]}>
            {chapter.novel?.title || route.params.novelTitle || 'Đọc truyện'}
          </Text>
          <Text style={[styles.headerSubtitle, { color: background.text }]}>
            Chương {chapter.chapterNumber}
            {chapter.isOffline ? ' · Offline' : ''}
          </Text>
        </View>
        <Pressable disabled={downloadPending} onPress={handleSaveOffline} style={styles.headerButton}>
          <Ionicons color={background.text} name="download-outline" size={20} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        onContentSizeChange={(_width, height) => {
          contentHeightRef.current = height;
        }}
        onLayout={(event) => {
          layoutHeightRef.current = event.nativeEvent.layout.height;
        }}
        onScroll={(event) => {
          scrollOffsetRef.current = event.nativeEvent.contentOffset.y;
        }}
        scrollEventThrottle={32}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.chapterHeading, { color: background.text }]}>{chapter.title}</Text>
        <Text
          style={[
            styles.chapterBody,
            {
              color: background.text,
              fontSize: settings.fontSize,
              lineHeight: Math.round(settings.fontSize * 1.9),
            },
          ]}
        >
          {chapter.content}
        </Text>
      </ScrollView>

      <View style={styles.toolbarWrap}>
        <ReaderToolbar
          darkMode={settings.darkMode}
          onDecreaseFont={() => setFontSize(Math.max(settings.fontSize - 1, 14))}
          onIncreaseFont={() => setFontSize(Math.min(settings.fontSize + 1, 28))}
          onNext={() => changeChapter(chapter.nextChapterId)}
          onPrevious={() => changeChapter(chapter.previousChapterId)}
          onToggleTheme={() => setDarkMode(!settings.darkMode)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    backgroundColor: '#f6f1e8',
  },
  errorText: {
    color: THEME_COLORS.danger,
    textAlign: 'center',
    fontSize: 16,
    lineHeight: 24,
  },
  backButton: {
    marginTop: 18,
  },
  backText: {
    color: THEME_COLORS.accent,
    fontWeight: '700',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 54,
    paddingBottom: 12,
  },
  headerButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  headerCenter: {
    flex: 1,
    paddingHorizontal: 12,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  headerSubtitle: {
    marginTop: 4,
    fontSize: 12,
    textAlign: 'center',
    opacity: 0.8,
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingBottom: 120,
  },
  chapterHeading: {
    fontSize: 28,
    fontWeight: '800',
    lineHeight: 36,
    marginBottom: 20,
  },
  chapterBody: {
    letterSpacing: 0.2,
  },
  toolbarWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 26,
  },
});
