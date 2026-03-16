// app/profile/notifications.tsx
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Switch, StatusBar,
} from 'react-native';
import { router } from 'expo-router';
import { Colors } from '@/constants/theme';

const PRIMARY = Colors.primary;

const NOTIFICATION_ITEMS = [
  { key: 'newEvent',  label: 'New Event' },
  { key: 'delivery',  label: 'Delivery' },
  { key: 'message',   label: 'Message' },
  { key: 'payment',   label: 'Payment' },
];

export default function NotificationsScreen() {
  const [settings, setSettings] = useState<Record<string, boolean>>({
    newEvent: true,
    delivery: true,
    message:  true,
    payment:  false,
  });

  const toggle = (key: string) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.groupLabel}>Message Notifications</Text>
        <View style={styles.card}>
          {NOTIFICATION_ITEMS.map((item, i) => (
            <View
              key={item.key}
              style={[styles.notifRow, i < NOTIFICATION_ITEMS.length - 1 && styles.notifRowBorder]}
            >
              <Text style={styles.notifLabel}>{item.label}</Text>
              <Switch
                value={settings[item.key]}
                onValueChange={() => toggle(item.key)}
                trackColor={{ false: '#E5E7EB', true: PRIMARY }}
                thumbColor="#fff"
              />
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: '#F8FAFC' },
  header:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 56, paddingHorizontal: 20, paddingBottom: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  backBtn:        { padding: 4 },
  backArrow:      { fontSize: 22, color: '#111' },
  headerTitle:    { fontSize: 17, fontWeight: '700', color: '#111' },
  groupLabel:     { fontSize: 12, fontWeight: '600', color: '#9CA3AF', paddingHorizontal: 24, paddingTop: 20, paddingBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  card:           { backgroundColor: '#fff', marginHorizontal: 16, borderRadius: 12, overflow: 'hidden' },
  notifRow:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14 },
  notifRowBorder: { borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  notifLabel:     { fontSize: 15, color: '#1E293B', fontWeight: '500' },
});