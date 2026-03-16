// app/index.tsx
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, StatusBar } from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Linking from 'expo-linking';
import { Colors, FontSize } from '../constants/theme';

const LOADER_WIDTH = 140;

export default function SplashScreen() {
  const fadeAnim    = useRef(new Animated.Value(0)).current;
  const scaleAnim   = useRef(new Animated.Value(0.85)).current;
  const loaderWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // ── Deep link handler (password reset from email) ──────────────────────
    const handleDeepLink = (url: string) => {
      const parsed = Linking.parse(url);
      // handles: hotelbooking://reset-password?token=abc123
      if (parsed.path === 'reset-password' && parsed.queryParams?.token) {
        router.push({
          pathname: '/auth/reset-password',
          params: { token: parsed.queryParams.token as string },
        });
      }
    };

    // Cold start — app opened FROM a deep link
    Linking.getInitialURL().then(url => {
      if (url) handleDeepLink(url);
    });

    // Warm start — app already open, receives deep link
    const sub = Linking.addEventListener('url', ({ url }) => handleDeepLink(url));

    // ── Splash animations ──────────────────────────────────────────────────
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, tension: 60, friction: 8, useNativeDriver: true }),
    ]).start();

    Animated.timing(loaderWidth, {
      toValue: LOADER_WIDTH,
      duration: 2200,
      delay: 300,
      useNativeDriver: false,
    }).start(async () => {
      try {
        const token = await AsyncStorage.getItem('accessToken');
        if (token) {
          router.replace('/(tabs)');     // already logged in
        } else {
          router.replace('/onboarding'); // first time
        }
      } catch {
        router.replace('/onboarding');   // fallback
      }
    });

    return () => sub.remove();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.splashBg} />
      <Animated.View style={[styles.logoArea, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
        <View style={styles.logoBadge}>
          <Text style={styles.logoLetter}>𝒢</Text>
        </View>
        <Text style={styles.hotelName}>Grand Hotel</Text>
        <Text style={styles.tagline}>Find Your Perfect Stay, Anytime, Anywhere</Text>
      </Animated.View>
      <View style={styles.loaderTrack}>
        <Animated.View style={[styles.loaderFill, { width: loaderWidth }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container:   { flex: 1, backgroundColor: Colors.splashBg, alignItems: 'center', justifyContent: 'center' },
  logoArea:    { alignItems: 'center', gap: 16 },
  logoLetter:  { fontSize: 52, color: Colors.splashBg, fontStyle: 'italic', fontWeight: '300', lineHeight: 62, marginTop: 4 },
  hotelName:   { fontSize: 30, fontWeight: '700', color: Colors.white, letterSpacing: 0.5 },
  tagline:     { fontSize: FontSize.sm, color: Colors.textWhiteMuted, textAlign: 'center', fontWeight: '300', letterSpacing: 0.3, paddingHorizontal: 40 },
  loaderTrack: { position: 'absolute', bottom: 80, width: 140, height: 3, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 99, overflow: 'hidden' },
  loaderFill:  { height: '100%', backgroundColor: Colors.white, borderRadius: 99 },
  logoBadge: {
  width: 140,
  height: 140,
  borderRadius: 70,
  backgroundColor: 'rgba(255,255,255,0.15)',
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: 8,
},
logoCircle: {
  width: 105,
  height: 105,
  borderRadius: 53,
  backgroundColor: 'rgba(255,255,255,0.25)',
  alignItems: 'center',
  justifyContent: 'center',
},
logoText: {
  fontSize: 66,
  color: '#FFFFFF',
  fontStyle: 'italic',
  fontWeight: '300',
  lineHeight: 76,
  marginTop: 6,
  textAlign: 'center',
},
});