import React from 'react';
import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack initialRouteName="splash">
      <Stack.Screen name="splash" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="auth" options={{ headerShown: false }} />
      <Stack.Screen name="onboarding" options={{ headerShown: false }} />
      <Stack.Screen
        name="medicine-detail"
        options={{
          headerStyle: { backgroundColor: '#202967' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontSize: 20 },
        }}
      />
    </Stack>
  );
}