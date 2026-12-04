import React, { useEffect } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

import AppButton from '../components/AppButton';
import ErrorState from '../components/ErrorState';
import Loading from '../components/Loading';
import useAuth from '../hooks/useAuth';
import { fetchProfileDashboard, selectProfileData, selectProfileError, selectProfileNotificationCount, selectProfileStatus } from '../store/profileSlice';
import { FONT_FAMILIES, THEME_COLORS } from '../utils/constants';

function InfoTile({ value, label }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statNumber}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function MenuItem({ title, description, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.menuCard}>
      <View style={styles.menuText}>
        <Text style={styles.menuTitle}>{title}</Text>
        <Text style={styles.menuSubtitle}>{description}</Text>
      </View>
      <Text style={styles.menuArrow}>›</Text>
    </TouchableOpacity>
  );
}

export default function ProfileScreen({ navigation }) {
  const dispatch = useDispatch();
  const { user, logout } = useAuth();
  const profile = useSelector(selectProfileData);
  const notificationCount = useSelector(selectProfileNotificationCount);
  const status = useSelector(selectProfileStatus);
  const error = useSelector(selectProfileError);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      dispatch(fetchProfileDashboard()).catch(() => undefined);
    });

    return unsubscribe;
  }, [dispatch, navigation]);

  if (status === 'loading' && !profile) {
    return <Loading message="Đang mở hồ sơ đọc..." />;
  }

  if (error && !profile) {
    return <ErrorState message={error} onRetry={() => dispatch(fetchProfileDashboard())} />;
  }

  if (!profile) {
    return <Loading message="Đang mở hồ sơ đọc..." />;
  }

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.eyebrow}>Profile</Text>

      <View style={styles.profileCard}>
        <Image
          source={{
            uri: profile.avatar || user?.avatar || 'https://picsum.photos/seed/profile-avatar/200/200',
          }}
          style={styles.avatar}
        />
        <View style={styles.profileBody}>
          <Text style={styles.name}>{profile.fullName}</Text>
          <Text style={styles.email}>{profile.email}</Text>
          <Text style={styles.role}>{profile.role}</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <InfoTile label="Yêu thích" value={profile.stats?.favoriteCount || 0} />
        <InfoTile label="Đã đọc" value={profile.stats?.readNovelCount || 0} />
        <InfoTile label="Thông báo" value={notificationCount} />
      </View>

      <MenuItem
        description="Cập nhật tên hiển thị và ảnh đại diện."
        onPress={() => navigation.navigate('EditProfile')}
        title="Chỉnh sửa hồ sơ"
      />
      <MenuItem
        description="Quản lý các chương đã lưu để đọc khi không có mạng."
        onPress={() => navigation.navigate('DownloadScreen')}
        title="Kho ngoại tuyến"
      />
      <MenuItem
        description="Đổi nền đọc, cỡ chữ và dọn dữ liệu cục bộ."
        onPress={() => navigation.navigate('Settings')}
        title="Tùy chỉnh trải nghiệm đọc"
      />

      <AppButton onPress={logout} style={styles.logoutButton} title="Đăng xuất" />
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
    marginBottom: 12,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 22,
    backgroundColor: THEME_COLORS.surface,
    borderWidth: 1,
    borderColor: THEME_COLORS.border,
  },
  avatar: {
    width: 82,
    height: 82,
    borderRadius: 18,
    backgroundColor: THEME_COLORS.surfaceMuted,
  },
  profileBody: {
    flex: 1,
    marginLeft: 14,
  },
  name: {
    color: THEME_COLORS.textPrimary,
    fontFamily: FONT_FAMILIES.display,
    fontSize: 28,
    lineHeight: 32,
  },
  email: {
    marginTop: 6,
    color: THEME_COLORS.textSecondary,
    fontSize: 14,
  },
  role: {
    marginTop: 8,
    color: THEME_COLORS.accentDeep,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
    marginBottom: 18,
  },
  statCard: {
    flex: 1,
    padding: 14,
    borderRadius: 18,
    backgroundColor: THEME_COLORS.surface,
    borderWidth: 1,
    borderColor: THEME_COLORS.border,
  },
  statNumber: {
    color: THEME_COLORS.textPrimary,
    fontSize: 22,
    fontWeight: '700',
  },
  statLabel: {
    marginTop: 4,
    color: THEME_COLORS.textSecondary,
    fontSize: 12,
  },
  menuCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 20,
    backgroundColor: THEME_COLORS.surface,
    borderWidth: 1,
    borderColor: THEME_COLORS.border,
    marginBottom: 12,
  },
  menuText: {
    flex: 1,
    paddingRight: 12,
  },
  menuTitle: {
    color: THEME_COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
  },
  menuSubtitle: {
    marginTop: 5,
    color: THEME_COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  menuArrow: {
    color: THEME_COLORS.textSecondary,
    fontSize: 22,
    marginTop: -2,
  },
  logoutButton: {
    marginTop: 6,
  },
});
