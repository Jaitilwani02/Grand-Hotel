// app/onboarding.tsx
import React, { useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Dimensions, ScrollView, StatusBar,
  ImageBackground, Animated, Platform,
} from 'react-native';
import { router } from 'expo-router';
import { Colors, FontSize } from '../constants/theme';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    image: { uri: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80' },
    title: 'Luxury and Comfort,\nJust a Tap Away',
    desc: 'Semper in cursus magna at erat varius, auris adipiscing. Elementum justo, laoreet id sem.',
  },
  {
    id: '2',
    image: { uri: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80' },
    title: 'Book with Ease, Stay\nwith Style',
    desc: 'Semper in cursus magna at erat varius, auris adipiscing. Elementum justo, laoreet id sem.',
  },
  {
    id: '3',
    image: { uri: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80' },
    title: 'Discover Your Dream\nHotel, Effortlessly',
    desc: 'Lorem ipsum is simply dummy text of the printing and typesetting industry.',
    isLast: true,
  },
];

function Dots({ current }: { current: number }) {
  return (
    <View style={styles.dotsRow}>
      {SLIDES.map((_, i) => (
        <View key={i} style={[styles.dot, i === current ? styles.dotActive : styles.dotInactive]} />
      ))}
    </View>
  );
}

export default function OnboardingScreen() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const btnScale = useRef(new Animated.Value(1)).current;

  const handleContinue = () => {
    Animated.sequence([
      Animated.timing(btnScale, { toValue: 0.96, duration: 80, useNativeDriver: true }),
      Animated.timing(btnScale, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();

    if (currentIndex < SLIDES.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      scrollRef.current?.scrollTo({ x: nextIndex * width, animated: true });
    } else {
      router.replace('/auth/login');
    }
  };

  const isLast = currentIndex === SLIDES.length - 1;
  const currentSlide = SLIDES[currentIndex];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        style={StyleSheet.absoluteFill}
      >
        {SLIDES.map((item) => (
          <ImageBackground
            key={item.id}
            source={item.image}
            style={styles.slide}
            resizeMode="cover"
          >
            <View style={styles.overlayTop} />
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.85)']}
              style={styles.overlayBottom}
            />
          </ImageBackground>
        ))}
      </ScrollView>

      <View style={styles.bottomCard}>
        <Text style={styles.title}>{currentSlide.title}</Text>
        <Text style={styles.desc}>{currentSlide.desc}</Text>
        <Dots current={currentIndex} />

        <Animated.View style={{ transform: [{ scale: btnScale }] }}>
          <TouchableOpacity style={styles.btn} onPress={handleContinue} activeOpacity={0.85}>
            <Text style={styles.btnText}>{isLast ? 'Get Started' : 'Continue'}</Text>
          </TouchableOpacity>
        </Animated.View>

        {isLast && (
          <TouchableOpacity
            onPress={() => router.replace('/auth/login')}
            style={styles.signupRow}
          >
            <Text style={styles.signupText}>
              Don&apos;t have an account?{' '}
              <Text style={styles.signupLink}>Sign up</Text>
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: '#000' },
  slide:         { width, height },
  overlayTop:    { position: 'absolute', top: 0, left: 0, right: 0, height: 120 },
  overlayBottom: { position: 'absolute', bottom: 0, left: 0, right: 0, height: height * 0.55 },
  bottomCard:    { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 28, paddingBottom: 48, paddingTop: 24, gap: 14 },
  title:         { fontSize: FontSize.xl, fontWeight: '700', color: Colors.white, lineHeight: 32, letterSpacing: 0.2 },
  desc:          { fontSize: FontSize.base, color: Colors.textWhiteMuted, lineHeight: 22, fontWeight: '300' },
  dotsRow:       { flexDirection: 'row', gap: 7, alignItems: 'center', marginTop: 4, marginBottom: 6 },
  dot:           { height: 7, borderRadius: 99 },
  dotActive:     { width: 22, backgroundColor: Colors.dotActive },
  dotInactive:   { width: 7, backgroundColor: Colors.dotInactive },
  btn:           { width: '100%', paddingVertical: 16, borderRadius: 8, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  btnText:       { fontSize: FontSize.md, fontWeight: '600', color: Colors.white, letterSpacing: 0.3 },
  signupRow:     { alignItems: 'center', marginTop: 4 },
  signupText:    { fontSize: FontSize.sm, color: Colors.textWhiteMuted },
  signupLink:    { color: Colors.white, fontWeight: '600', textDecorationLine: 'underline' },
});