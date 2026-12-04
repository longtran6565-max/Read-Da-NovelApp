import React, { useEffect } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import Loading from '../components/Loading';
import { clearHistories, fetchHistories, selectHistoryError, selectHistoryItems, selectHistoryStatus } from '../store/librarySlice';
import { FONT_FAMILIES, THEME_COLORS } from '../utils/constants';
import { formatRelativeTime } from '../utils/formatDate';

export default function HistoryScreen({ navigation }) {
  const dispatch = useDispatch();
  const histories = useSelector(selectHistoryItems);
  const status = useSelector(selectHistoryStatus);
  const error = useSelector(selectHistoryError);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      dispatch(fetchHistories()).catch(() => undefined);
    });

    return unsubscribe;
  }, [dispatch, navigation]);

  const clearRemoteHistory = async () => {
    try {
      await dispatch(clearHistories()).unwrap();
    } catch (requestError) {
      Alert.alert('Thông báo', requestError || 'Không thể xóa lịch sử');
    }
  };

  if (status === 'loading' && histories.length === 0) {
    return <Loading message="Đang mở lịch sử đọc..." />;
  }

  if (error && histories.length === 0) {
    return <ErrorState message={error} onRetry={() => dispatch(fetchHistories())} />;
  }

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.eyebrow}>History</Text>
          <Text style={styles.title}>Nhịp đọc gần đây.</Text>
        </View>
        {histories.length > 0 ? (
          <TouchableOpacity onPress={clearRemoteHistory} style={styles.clearButton}>
            <Text style={styles.clearText}>Xóa hết</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <Text style={styles.subtitle}>
        Mỗi truyện đang dở sẽ giữ lại đúng chương và tiến độ để bạn mở tiếp ngay.
      </Text>

      {histories.length === 0 ? (
        <EmptyState
          description="Sau khi đọc truyện, chương gần nhất sẽ được ghim lại ở đây để bạn quay lại thật nhanh."
          title="Chưa có lịch sử đọc"
        />
      ) : null}

      {histories.map((history) => (
        <TouchableOpacity
          key={history.id}
          onPress={() =>
            navigation.navigate('Reader', {
              chapterId: history.chapter.id,
              novelId: history.novel.id,
              novelTitle: history.novel.title,
            })
          }
          style={styles.card}
        >
          <Text style={styles.cardTitle}>{history.novel.title}</Text>
          <Text style={styles.cardSubtitle}>{history.chapter.title}</Text>
          <View style={styles.cardMetaRow}>
            <Text style={styles.cardMeta}>{Math.round(history.progressPercent || 0)}%</Text>
            <Text style={styles.cardTime}>{formatRelativeTime(history.updatedAt)}</Text>
          </View>
        </TouchableOpacity>
      ))}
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
  clearButton: {
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  clearText: {
    color: THEME_COLORS.danger,
    fontSize: 13,
    fontWeight: '700',
  },
  card: {
    padding: 16,
    borderRadius: 20,
    backgroundColor: THEME_COLORS.surface,
    borderWidth: 1,
    borderColor: THEME_COLORS.border,
    marginBottom: 12,
  },
  cardTitle: {
    color: THEME_COLORS.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 24,
  },
  cardSubtitle: {
    marginTop: 5,
    color: THEME_COLORS.textSecondary,
    fontSize: 14,
  },
  cardMetaRow: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardMeta: {
    color: THEME_COLORS.accentDeep,
    fontSize: 13,
    fontWeight: '700',
  },
  cardTime: {
    color: THEME_COLORS.textSecondary,
    fontSize: 12,
  },
});
