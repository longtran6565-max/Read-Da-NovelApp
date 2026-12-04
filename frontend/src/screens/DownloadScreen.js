import React, { useEffect } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import Loading from '../components/Loading';
import { fetchDownloads, removeOfflineChapter, selectDownloadError, selectDownloadStatus, selectDownloadsByNovel } from '../store/librarySlice';
import { THEME_COLORS } from '../utils/constants';

export default function DownloadScreen({ navigation, route }) {
  const dispatch = useDispatch();
  const routeNovelId = route.params?.novelId;
  const downloads = useSelector((state) => selectDownloadsByNovel(state, routeNovelId));
  const status = useSelector(selectDownloadStatus);
  const error = useSelector(selectDownloadError);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      dispatch(fetchDownloads()).catch(() => undefined);
    });

    return unsubscribe;
  }, [dispatch, navigation]);

  const handleRemove = async (chapterId) => {
    try {
      await dispatch(removeOfflineChapter(chapterId)).unwrap();
    } catch (requestError) {
      Alert.alert('Thông báo', requestError || 'Không thể xóa dữ liệu offline');
    }
  };

  if (status === 'loading' && downloads.length === 0) {
    return <Loading message="Đang mở kho ngoại tuyến..." />;
  }

  if (error && downloads.length === 0) {
    return <ErrorState message={error} onRetry={() => dispatch(fetchDownloads())} />;
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Tải offline</Text>

      {downloads.length === 0 ? (
        <EmptyState
          description="Hãy vào một truyện và tải chương để đọc khi mất mạng."
          title="Chưa có chương nào được tải"
        />
      ) : null}

      {downloads.map((item) => (
        <View key={item.chapterId} style={styles.card}>
          <TouchableOpacity
            onPress={() =>
              navigation.navigate('Reader', {
                chapterId: item.chapterId,
                novelId: item.novelId,
                novelTitle: item.novelTitle,
              })
            }
          >
            <Text style={styles.cardTitle}>{item.novelTitle}</Text>
            <Text style={styles.cardSubtitle}>{item.chapterTitle}</Text>
          </TouchableOpacity>
          <Text onPress={() => handleRemove(item.chapterId)} style={styles.removeLink}>
            Xóa khỏi máy
          </Text>
        </View>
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
    fontSize: 30,
    fontWeight: '800',
    color: THEME_COLORS.textPrimary,
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#fffaf2',
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#eadfcf',
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: THEME_COLORS.textPrimary,
  },
  cardSubtitle: {
    marginTop: 6,
    color: THEME_COLORS.textSecondary,
  },
  removeLink: {
    marginTop: 12,
    color: THEME_COLORS.danger,
    fontWeight: '700',
  },
});
