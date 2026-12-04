import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import useAuth from '../hooks/useAuth';
import useReaderSettings from '../hooks/useReaderSettings';
import AuthNavigator from './AuthNavigator';
import MainTabNavigator from './MainTabNavigator';
import SplashScreen from '../screens/SplashScreen';
import NovelDetailScreen from '../screens/NovelDetailScreen';
import ChapterListScreen from '../screens/ChapterListScreen';
import ReaderScreen from '../screens/ReaderScreen';
import CategoryScreen from '../screens/CategoryScreen';
import DownloadScreen from '../screens/DownloadScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import SettingsScreen from '../screens/SettingsScreen';
import CommentScreen from '../screens/CommentScreen';
import RatingScreen from '../screens/RatingScreen';
import ReportNovelScreen from '../screens/ReportNovelScreen';
import { FONT_FAMILIES, THEME_COLORS } from '../utils/constants';

const Stack = createNativeStackNavigator();

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: THEME_COLORS.background,
    card: THEME_COLORS.surface,
    text: THEME_COLORS.textPrimary,
    border: THEME_COLORS.border,
    primary: THEME_COLORS.accentDeep,
  },
};

export default function AppNavigator() {
  const { isAuthenticated, isLoading } = useAuth();
  const { isReady } = useReaderSettings();

  if (isLoading || !isReady) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      {isAuthenticated ? (
        <Stack.Navigator
          screenOptions={{
            headerStyle: {
              backgroundColor: THEME_COLORS.surface,
            },
            headerTitleStyle: {
              color: THEME_COLORS.textPrimary,
              fontFamily: FONT_FAMILIES.display,
              fontSize: 24,
            },
            headerTintColor: THEME_COLORS.textPrimary,
            headerBackTitleVisible: false,
            headerShadowVisible: false,
            contentStyle: {
              backgroundColor: THEME_COLORS.background,
            },
          }}
        >
          <Stack.Screen component={MainTabNavigator} name="MainTabs" options={{ headerShown: false }} />
          <Stack.Screen component={NovelDetailScreen} name="NovelDetail" options={{ title: 'Tác phẩm' }} />
          <Stack.Screen component={ChapterListScreen} name="ChapterList" options={{ title: 'Danh mục chương' }} />
          <Stack.Screen component={ReaderScreen} name="Reader" options={{ headerShown: false }} />
          <Stack.Screen component={CategoryScreen} name="Category" options={{ title: 'Kệ thể loại' }} />
          <Stack.Screen component={DownloadScreen} name="DownloadScreen" options={{ title: 'Kho ngoại tuyến' }} />
          <Stack.Screen component={EditProfileScreen} name="EditProfile" options={{ title: 'Hồ sơ đọc' }} />
          <Stack.Screen component={SettingsScreen} name="Settings" options={{ title: 'Tùy chỉnh' }} />
          <Stack.Screen component={CommentScreen} name="Comments" options={{ title: 'Bình luận' }} />
          <Stack.Screen component={RatingScreen} name="Ratings" options={{ title: 'Đánh giá' }} />
          <Stack.Screen component={ReportNovelScreen} name="ReportNovel" options={{ title: 'Báo cáo nội dung' }} />
        </Stack.Navigator>
      ) : (
        <AuthNavigator />
      )}
    </NavigationContainer>
  );
}
