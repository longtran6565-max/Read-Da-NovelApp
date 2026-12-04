import React, { useCallback, useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import ratingApi from '../api/ratingApi';
import AppButton from '../components/AppButton';
import Loading from '../components/Loading';
import useAuth from '../hooks/useAuth';
import { THEME_COLORS } from '../utils/constants';

export default function RatingScreen({ route }) {
  const { novelId } = route.params;
  const { user } = useAuth();
  const [ratingData, setRatingData] = useState(null);
  const [selectedScore, setSelectedScore] = useState(5);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchRatings = useCallback(async () => {
    try {
      setLoading(true);
      const response = await ratingApi.getNovelRatings(novelId);
      setRatingData(response.data.data);

      const ownRating = response.data.data.items.find((item) => item.user.id === user?.id);
      if (ownRating) {
        setSelectedScore(ownRating.score);
      }
    } catch (_error) {
      Alert.alert('Thông báo', 'Không thể tải đánh giá');
    } finally {
      setLoading(false);
    }
  }, [novelId, user?.id]);

  useEffect(() => {
    fetchRatings();
  }, [fetchRatings]);

  const ownRating = ratingData?.items.find((item) => item.user.id === user?.id);

  const handleSubmit = async () => {
    try {
      setSubmitting(true);

      if (ownRating) {
        await ratingApi.updateRating(ownRating.id, { score: selectedScore });
      } else {
        await ratingApi.createRating({
          novelId,
          score: selectedScore,
        });
      }

      await fetchRatings();
    } catch (requestError) {
      Alert.alert('Thông báo', requestError.response?.data?.message || 'Không thể lưu đánh giá');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!ownRating) {
      return;
    }

    try {
      await ratingApi.deleteRating(ownRating.id);
      await fetchRatings();
    } catch (requestError) {
      Alert.alert('Thông báo', requestError.response?.data?.message || 'Không thể xóa đánh giá');
    }
  };

  if (loading || !ratingData) {
    return <Loading message="Đang tải đánh giá..." />;
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>Điểm trung bình</Text>
        <Text style={styles.summaryScore}>{Number(ratingData.averageScore || 0).toFixed(1)}</Text>
        <Text style={styles.summaryCount}>{ratingData.totalRatings} lượt đánh giá</Text>
      </View>

      <Text style={styles.sectionTitle}>Chọn điểm của bạn</Text>
      <View style={styles.scoreRow}>
        {[1, 2, 3, 4, 5].map((score) => (
          <TouchableOpacity
            key={score}
            onPress={() => setSelectedScore(score)}
            style={[styles.scoreButton, selectedScore === score && styles.scoreButtonActive]}
          >
            <Text style={[styles.scoreText, selectedScore === score && styles.scoreTextActive]}>
              {score}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <AppButton
        loading={submitting}
        onPress={handleSubmit}
        title={ownRating ? 'Cập nhật đánh giá' : 'Gửi đánh giá'}
      />
      {ownRating ? (
        <Text onPress={handleDelete} style={styles.deleteLink}>
          Xóa đánh giá của tôi
        </Text>
      ) : null}

      <Text style={styles.sectionTitle}>Đánh giá gần đây</Text>
      {ratingData.items.map((item) => (
        <View key={item.id} style={styles.ratingCard}>
          <Text style={styles.ratingName}>{item.user.fullName}</Text>
          <Text style={styles.ratingScore}>Điểm: {item.score}/5</Text>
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
  summaryCard: {
    backgroundColor: '#fffaf2',
    borderRadius: 22,
    padding: 22,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#eadfcf',
  },
  summaryLabel: {
    color: THEME_COLORS.textSecondary,
    fontWeight: '600',
  },
  summaryScore: {
    marginTop: 8,
    fontSize: 42,
    fontWeight: '800',
    color: THEME_COLORS.textPrimary,
  },
  summaryCount: {
    marginTop: 8,
    color: THEME_COLORS.accent,
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: THEME_COLORS.textPrimary,
    marginTop: 24,
    marginBottom: 14,
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  scoreButton: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fffaf2',
    borderWidth: 1,
    borderColor: '#eadfcf',
  },
  scoreButtonActive: {
    backgroundColor: THEME_COLORS.accent,
    borderColor: THEME_COLORS.accent,
  },
  scoreText: {
    fontWeight: '800',
    color: THEME_COLORS.textPrimary,
  },
  scoreTextActive: {
    color: '#ffffff',
  },
  deleteLink: {
    marginTop: 14,
    color: THEME_COLORS.danger,
    fontWeight: '700',
    textAlign: 'center',
  },
  ratingCard: {
    backgroundColor: '#fffaf2',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#eadfcf',
    marginBottom: 12,
  },
  ratingName: {
    color: THEME_COLORS.textPrimary,
    fontWeight: '800',
  },
  ratingScore: {
    marginTop: 6,
    color: THEME_COLORS.textSecondary,
  },
});
