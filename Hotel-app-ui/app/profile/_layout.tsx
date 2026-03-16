// app/profile/_layout.tsx
import { Stack } from 'expo-router';

export default function ProfileLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="personal-info" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="privacy"       options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="language"      options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="notifications" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="help"          options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="security"      options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="your-card"     options={{ animation: 'slide_from_right' }} />
    </Stack>
  );
}