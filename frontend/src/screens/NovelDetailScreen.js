import React, { useEffect } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

import AppButton from '../components/AppButton';
import ErrorState from '../components/ErrorState';
import Loading from '../components/Loading';
import {
  fetchNovelDetail,
  selectNovelDetailEntry,
} from '../store/catalogSlice';
import {
  fetchFavorites,
  selectIsFavoritePending,
  selectIsNovelFavorite,
  selectFavoriteStatus,
  toggleFavorite,
} from '../store/librarySlice';
import { FONT_FAMILIES, THEME_COLORS, getNovelStatusLabel } from '../utils/constants';
import { formatRelativeTime } from '../utils/formatDate';

function SectionTitle({ eyebrow, title }) {
  return (
    <View style={styles.sectionTitleWrap}>
      {eyebrow ? <Text style={styles.sectionEyebrow}>{eyebrow}</Text> : null}
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );
}

export default function NovelDetailScreen({ navigation, route }) {
  const dispatch = useDispatch();
  const { novelId } = route.params;
  const detailEntry = useSelector((state) => selectNovelDetailEntry(state, novelId));
  const favoriteStatus = useSelector(selectFavoriteStatus);
  const isFavorite = useSelector((state) => selectIsNovelFavorite(state, novelId));
  const favoriteLoading = useSelector((state) => selectIsFavoritePending(state, novelId));
  const novel = detailEntry.data;

  useEffect(() => {
    dispatch(fetchNovelDetail(novelId)).catch(() => undefined);
  }, [dispatch, novelId]);

  useEffect(() => {
    if (favoriteStatus === 'idle') {
      dispatch(fetchFavorites()).catch(() => undefined);
    }
  }, [dispatch, favoriteStatus]);

  const fetchDetail = async () => {
    await dispatch(fetchNovelDetail(novelId)).unwrap();
  };

  const handleToggleFavorite = async () => {
    if (!novel) {
      return;
    }

    try {
      await dispatch(toggleFavorite({ novelId, novel })).unwrap();
    } catch (requestError) {
      Alert.alert('Thông báo', requestError || 'Không thể cập nhật yêu thích');
    }
  };

  if (detailEntry.status === 'loading' && !novel) {
    return <Loading message="Đang mở hồ sơ tác phẩm..." />;
  }

  if (detailEntry.error && !novel) {
    return <ErrorState message={detailEntry.error} onRetry={fetchDetail} />;
  }

  if (!novel) {
    return null;
  }

  const firstChapter = novel.chapters[0];

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.heroCard}>
        <View style={styles.heroOrbLarge} />
        <View style={styles.heroOrbSmall} />

        <Image source={{ uri: novel.coverImage }} style={styles.cover} />

        <View style={styles.heroBody}>
          <Text style={styles.heroBadge}>{getNovelStatusLabel(novel.status)}</Text>
          <Text style={styles.title}>{novel.title}</Text>
          <Text style={styles.author}>Tác giả: {novel.author}</Text>

          <View style={styles.metaWrap}>
            <Text style={styles.metaChip}>★ {Number(novel.averageRating || 0).toFixed(1)}</Text>
            <Text style={styles.metaChip}>{novel.chapterCount} chương</Text>
            <Text style={styles.metaChip}>{novel.viewCount || 0} lượt xem</Text>
          </View>

          <Text style={styles.description}>{novel.description}</Text>
        </View>
      </View>

      <View style={styles.buttonRow}>
        <AppButton
          disabled={!firstChapter}
          onPress={() =>
            firstChapter
              ? navigation.navigate('Reader', {
                  chapterId: firstChapter.id,
                  novelId: novel.id,
                  novelTitle: novel.title,
                })
              : null
          }
          style={styles.flexButton}
          title="Mở chương đầu"
        />
        <AppButton
          loading={favoriteLoading}
          onPress={handleToggleFavorite}
          style={styles.flexButton}
          title={isFavorite ? 'Bỏ yêu thích' : 'Lưu vào kệ'}
          variant="secondary"
        />
      </View>

      <AppButton
        onPress={() =>
          navigation.navigate('ChapterList', {
            novelId: novel.id,
            novelTitle: novel.title,
          })
        }
        style={styles.secondaryAction}
        title="Xem toàn bộ chương và tải ngoại tuyến"
        variant="secondary"
      />

      <View style={styles.section}>
        <SectionTitle eyebrow="Phân loại" title="Kệ thể loại" />
        <View style={styles.categoryRow}>
          {novel.categories.map((category) => (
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
              <Text style={styles.categoryText}>{category.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionTitle eyebrow="Tiếp tục từ đây" title="Các chương gần nhất" />

        {novel.chapters.slice(0, 5).map((chapter, index) => (
          <TouchableOpacity
            key={chapter.id}
            onPress={() =>
              navigation.navigate('Reader', {
                chapterId: chapter.id,
                novelId: novel.id,
                novelTitle: novel.title,
              })
            }
            style={[styles.chapterRow, index === 0 && styles.chapterRowFeatured]}
          >
            <View style={styles.chapterIndex}>
              <Text style={styles.chapterIndexText}>{String(index + 1).padStart(2, '0')}</Text>
            </View>

            <View style={styles.chapterBody}>
              <Text style={styles.chapterTitle}>{chapter.title}</Text>
              <Text style={styles.chapterMeta}>{chapter.viewCount} lượt đọc</Text>
            </View>

            <Text style={styles.chapterAction}>Đọc</Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          onPress={() =>
            navigation.navigate('ChapterList', {
              novelId: novel.id,
              novelTitle: novel.title,
            })
          }
          style={styles.sectionLink}
        >
          <Text style={styles.sectionLinkText}>Mở danh sách chương đầy đủ</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <SectionTitle eyebrow="Cộng đồng đọc" title="Bình luận mới" />

        {novel.comments.length === 0 ? (
          <Text style={styles.emptyText}>Chưa có bình luận nào cho tác phẩm này.</Text>
        ) : null}

        {novel.comments.slice(0, 3).map((comment) => (
          <View key={comment.id} style={styles.commentCard}>
            <Text style={styles.commentAuthor}>{comment.user.fullName}</Text>
            <Text style={styles.commentContent}>{comment.content}</Text>
            <Text style={styles.commentTime}>{formatRelativeTime(comment.createdAt)}</Text>
          </View>
        ))}

        <TouchableOpacity
          onPress={() =>
            navigation.navigate('Comments', {
              novelId: novel.id,
              novelTitle: novel.title,
            })
          }
          style={styles.sectionLink}
        >
          <Text style={styles.sectionLinkText}>Xem toàn bộ bình luận</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footerActions}>
        <AppButton
          onPress={() =>
            navigation.navigate('Ratings', {
              novelId: novel.id,
              novelTitle: novel.title,
            })
          }
          style={styles.flexButton}
          title="Đánh giá"
          variant="secondary"
        />
        <AppButton
          onPress={() =>
            navigation.navigate('ReportNovel', {
              novelId: novel.id,
              novelTitle: novel.title,
            })
          }
          style={styles.flexButton}
          title="Báo cáo"
          variant="secondary"
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 120,
  },
  heroCard: {
    padding: 16,
    borderRadius: 32,
    backgroundColor: '#e8e0d1',
    overflow: 'hidden',
  },
  heroOrbLarge: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(68, 99, 83, 0.1)',
    top: -88,
    right: -36,
  },
  heroOrbSmall: {
    position: 'absolute',
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: 'rgba(248, 244, 238, 0.72)',
    top: 24,
    right: 24,
  },
  cover: {
    width: '100%',
    height: 380,
    borderRadius: 28,
    backgroundColor: THEME_COLORS.surfaceMuted,
  },
  heroBody: {
    marginTop: 18,
  },
  heroBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(34, 54, 45, 0.08)',
    color: THEME_COLORS.accentDeep,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  title: {
    marginTop: 14,
    fontFamily: FONT_FAMILIES.display,
    fontSize: 36,
    lineHeight: 42,
    color: THEME_COLORS.textPrimary,
  },
  author: {
    marginTop: 8,
    color: '#5f554d',
    fontSize: 15,
  },
  metaWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 18,
  },
  metaChip: {
    backgroundColor: 'rgba(248, 244, 238, 0.76)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 9,
    color: THEME_COLORS.accentDeep,
    fontSize: 12,
    fontWeight: '700',
  },
  description: {
    marginTop: 18,
    fontSize: 15,
    lineHeight: 24,
    color: '#4f4740',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 22,
  },
  flexButton: {
    flex: 1,
  },
  secondaryAction: {
    marginTop: 12,
  },
  section: {
    marginTop: 30,
  },
  sectionTitleWrap: {
    marginBottom: 14,
  },
  sectionEyebrow: {
    color: THEME_COLORS.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  sectionTitle: {
    marginTop: 8,
    fontFamily: FONT_FAMILIES.display,
    fontSize: 30,
    lineHeight: 34,
    color: THEME_COLORS.textPrimary,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryChip: {
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 999,
    backgroundColor: THEME_COLORS.surface,
    borderWidth: 1,
    borderColor: THEME_COLORS.border,
  },
  categoryText: {
    color: THEME_COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  chapterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
    borderRadius: 24,
    backgroundColor: THEME_COLORS.surface,
    borderWidth: 1,
    borderColor: THEME_COLORS.border,
  },
  chapterRowFeatured: {
    backgroundColor: '#f1ece4',
  },
  chapterIndex: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: THEME_COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  chapterIndexText: {
    color: THEME_COLORS.accentDeep,
    fontSize: 13,
    fontWeight: '700',
  },
  chapterBody: {
    flex: 1,
  },
  chapterTitle: {
    color: THEME_COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  chapterMeta: {
    marginTop: 5,
    color: THEME_COLORS.textSecondary,
    fontSize: 13,
  },
  chapterAction: {
    color: THEME_COLORS.accentDeep,
    fontSize: 14,
    fontWeight: '700',
  },
  sectionLink: {
    marginTop: 4,
    paddingVertical: 8,
  },
  sectionLinkText: {
    color: THEME_COLORS.accentDeep,
    fontSize: 14,
    fontWeight: '700',
  },
  commentCard: {
    backgroundColor: THEME_COLORS.surface,
    borderRadius: 24,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: THEME_COLORS.border,
  },
  commentAuthor: {
    color: THEME_COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  commentContent: {
    marginTop: 8,
    color: '#4f4740',
    lineHeight: 22,
  },
  commentTime: {
    marginTop: 10,
    color: THEME_COLORS.textSecondary,
    fontSize: 12,
  },
  emptyText: {
    color: THEME_COLORS.textSecondary,
    lineHeight: 22,
  },
  footerActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
});
