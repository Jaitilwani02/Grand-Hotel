// app/(tabs)/index.tsx
import { Colors } from '@/constants/theme';
import { StyleSheet, Text, View } from 'react-native';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>🏨 Welcome to Grand Hotel</Text>
      <Text style={styles.sub}>Home screen coming soon</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  text: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.primary,
  },
  sub: {
    fontSize: 14,
    color: '#9CA3AF',
  },
});