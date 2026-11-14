import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import MainRoutes from '@/routes';
import { fonts } from '@theme';

SplashScreen.preventAutoHideAsync();

export default function App() {
  const [loaded, error] = useFonts({
    [fonts.glacialRegular]: require('@assets/fonts/GlacialIndifference-Regular.otf'),
    [fonts.glacialBold]: require('@assets/fonts/GlacialIndifference-Bold.otf'),
    [fonts.someTimeLater]: require('@assets/fonts/SomeTimeLater.otf'),
  });

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <GestureHandlerRootView style={styles.root}>
      <MainRoutes />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
