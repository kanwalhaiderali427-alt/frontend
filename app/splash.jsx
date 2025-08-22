import React, { useEffect } from 'react';
import { View, Image, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

export default function Splash() {
  useEffect(() => {
    async function prepare() {
      try {
        await SplashScreen.preventAutoHideAsync();
        await new Promise(resolve => setTimeout(resolve, 5000));
        const hasSeenOnboarding = await AsyncStorage.getItem('hasSeenOnboarding');
        console.log('Splash: hasSeenOnboarding:', hasSeenOnboarding);
        router.replace(hasSeenOnboarding === 'true' ? '/(tabs)' : '/onboarding');
      } catch (e) {
        console.warn('Splash: Error preparing app:', e);
        router.replace('/(tabs)'); // Fallback to Home
      } finally {
        await SplashScreen.hideAsync();
      }
    }
    prepare();
  }, []);

  return (
    <View style={styles.container}>
      <Image
        source={require('../assets/logo.png')}
        style={styles.image}
        onError={(error) => console.log('Splash: Image error:', error.nativeEvent)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: 200,
    height: 200,
    resizeMode: 'contain',
  },
});