import "react-native-gesture-handler";
import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';

import AppNavigator from './src/navigation/AppNavigator';
import StoreBootstrap from './src/store/StoreBootstrap';
import store from './src/store/store';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Provider store={store}>
        <SafeAreaProvider>
          <StoreBootstrap>
            <StatusBar style="light" />
            <AppNavigator />
          </StoreBootstrap>
        </SafeAreaProvider>
      </Provider>
    </GestureHandlerRootView>
  );
}
