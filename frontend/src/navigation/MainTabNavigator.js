import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import FavoriteScreen from '../screens/FavoriteScreen';
import HistoryScreen from '../screens/HistoryScreen';
import HomeScreen from '../screens/HomeScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SearchScreen from '../screens/SearchScreen';
import { FONT_FAMILIES, THEME_COLORS } from '../utils/constants';

const Tab = createBottomTabNavigator();

const getIconName = (routeName, focused) => {
  const iconMap = {
    Home: focused ? 'library' : 'library-outline',
    Search: focused ? 'search' : 'search-outline',
    Favorite: focused ? 'heart' : 'heart-outline',
    History: focused ? 'time' : 'time-outline',
    Profile: focused ? 'person' : 'person-outline',
  };

  return iconMap[routeName];
};

function TabIcon({ color, focused, name }) {
  return (
    <View style={[styles.iconShell, focused && styles.iconShellActive]}>
      <Ionicons color={focused ? THEME_COLORS.accentDeep : color} name={name} size={20} />
    </View>
  );
}

export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: THEME_COLORS.accentDeep,
        tabBarInactiveTintColor: '#8a8177',
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        tabBarItemStyle: styles.tabItem,
        tabBarIcon: ({ color, focused }) => (
          <TabIcon color={color} focused={focused} name={getIconName(route.name, focused)} />
        ),
      })}
    >
      <Tab.Screen component={HomeScreen} name="Home" options={{ title: 'Trang chủ' }} />
      <Tab.Screen component={SearchScreen} name="Search" options={{ title: 'Tìm kiếm' }} />
      <Tab.Screen component={FavoriteScreen} name="Favorite" options={{ title: 'Yêu thích' }} />
      <Tab.Screen component={HistoryScreen} name="History" options={{ title: 'Lịch sử' }} />
      <Tab.Screen component={ProfileScreen} name="Profile" options={{ title: 'Cá nhân' }} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 86,
    paddingTop: 10,
    paddingBottom: 16,
    backgroundColor: THEME_COLORS.surface,
    borderTopWidth: 0,
    shadowColor: '#2a2016',
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: {
      width: 0,
      height: -8,
    },
    elevation: 10,
  },
  tabItem: {
    paddingVertical: 2,
  },
  tabLabel: {
    fontFamily: FONT_FAMILIES.body,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  iconShell: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconShellActive: {
    backgroundColor: THEME_COLORS.accentSoft,
  },
});
