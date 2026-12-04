import React, { useCallback, useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import commentApi from '../api/commentApi';
import AppButton from '../components/AppButton';
import Loading from '../components/Loading';
import useAuth from '../hooks/useAuth';
import { formatRelativeTime } from '../utils/formatDate';
import { THEME_COLORS } from '../utils/constants';

function CommentItem({ comment, currentUserId, onDelete, onEdit, depth = 0 }) {
  return (
    <View style={[styles.commentCard, depth > 0 && styles.replyCard]}>
      <Text style={styles.commentAuthor}>{comment.user.fullName}</Text>
      <Text style={styles.commentBody}>{comment.content}</Text>
      <Text style={styles.commentTime}>{formatRelativeTime(comment.createdAt)}</Text>

      {comment.user.id === currentUserId ? (
        <View style={styles.actionRow}>
          <Text onPress={() => onEdit(comment)} style={styles.actionLink}>
            Sửa
          </Text>
          <Text onPress={() => onDelete(comment.id)} style={[styles.actionLink, styles.deleteLink]}>
            Xóa
          </Text>
        </View>
      ) : null}

      {comment.replies?.map((reply) => (
        <CommentItem
          comment={reply}
          currentUserId={currentUserId}
          depth={depth + 1}
          key={reply.id}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      ))}
    </View>
  );
}

export default function CommentScreen({ route }) {
  const { novelId } = route.params;
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState('');
  const [editingComment, setEditingComment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchComments = useCallback(async () => {
    try {
      setLoading(true);
      const response = await commentApi.getNovelComments(novelId);
      setComments(response.data.data);
    } catch (_error) {
      Alert.alert('Thông báo', 'Không thể tải bình luận');
    } finally {
      setLoading(false);
    }
  }, [novelId]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const handleSubmit = async () => {
    if (!content.trim()) {
      Alert.alert('Thông báo', 'Vui lòng nhập nội dung bình luận');
      return;
    }

    try {
      setSubmitting(true);

      if (editingComment) {
        await commentApi.updateComment(editingComment.id, { content });
      } else {
        await commentApi.createComment({
          novelId,
          content,
        });
      }

      setContent('');
      setEditingComment(null);
      await fetchComments();
    } catch (requestError) {
      Alert.alert('Thông báo', requestError.response?.data?.message || 'Không thể gửi bình luận');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    try {
      await commentApi.deleteComment(commentId);
      await fetchComments();
    } catch (requestError) {
      Alert.alert('Thông báo', requestError.response?.data?.message || 'Không thể xóa bình luận');
    }
  };

  if (loading) {
    return <Loading message="Đang tải bình luận..." />;
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Thảo luận</Text>

      <TextInput
        multiline
        onChangeText={setContent}
        placeholder="Chia sẻ cảm nhận của bạn..."
        placeholderTextColor="#8a7f72"
        style={styles.textArea}
        value={content}
      />
      <AppButton
        loading={submitting}
        onPress={handleSubmit}
        title={editingComment ? 'Cập nhật bình luận' : 'Gửi bình luận'}
      />

      <View style={styles.commentList}>
        {comments.map((comment) => (
          <CommentItem
            comment={comment}
            currentUserId={user?.id}
            key={comment.id}
            onDelete={handleDelete}
            onEdit={(item) => {
              setEditingComment(item);
              setContent(item.content);
            }}
          />
        ))}
      </View>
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
    marginBottom: 18,
  },
  textArea: {
    backgroundColor: '#fffaf2',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#eadfcf',
    padding: 16,
    minHeight: 110,
    textAlignVertical: 'top',
    marginBottom: 16,
    color: THEME_COLORS.textPrimary,
  },
  commentList: {
    marginTop: 20,
  },
  commentCard: {
    backgroundColor: '#fffaf2',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#eadfcf',
    marginBottom: 12,
  },
  replyCard: {
    marginTop: 12,
    marginLeft: 12,
    backgroundColor: '#f7f1e7',
  },
  commentAuthor: {
    fontWeight: '800',
    color: THEME_COLORS.textPrimary,
  },
  commentBody: {
    marginTop: 6,
    color: THEME_COLORS.textPrimary,
    lineHeight: 22,
  },
  commentTime: {
    marginTop: 8,
    color: THEME_COLORS.textSecondary,
    fontSize: 12,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 18,
    marginTop: 10,
  },
  actionLink: {
    color: THEME_COLORS.accent,
    fontWeight: '700',
  },
  deleteLink: {
    color: THEME_COLORS.danger,
  },
});
