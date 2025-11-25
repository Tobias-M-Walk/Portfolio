import 'react-native-gesture-handler';
import React from 'react';
import { RootNavigator } from './src/navigation/root_navigator';
import { ThemeProvider } from './src/constants/CSS/theme_context';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';


export default function App() {
   return (
    <ThemeProvider>
      <NavigationContainer>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <SafeAreaProvider>
            <View style={{ flex: 1 }}>
              <RootNavigator />
            </View>
          </SafeAreaProvider>
        </GestureHandlerRootView>
      </NavigationContainer>
    </ThemeProvider>
  );
}
