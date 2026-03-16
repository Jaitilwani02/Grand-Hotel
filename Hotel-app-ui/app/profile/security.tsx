// app/profile/security.tsx
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Switch, StatusBar,
} from 'react-native';
import { router } from 'expo-router';
import { Colors } from '@/constants/theme';

const PRIMARY = Colors.primary;

export default function SecurityScreen() {
  const [faceId, setFaceId]       = useState(true);
  const [rememberPass, setRemPass] = useState(true);
  const [touchId, setTouchId]     = useState(false);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Security</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <SecurityRow label="Face ID"          value={faceId}      onToggle={() => setFaceId(!faceId)} />
          <SecurityRow label="Remember Password" value={rememberPass} onToggle={() => setRemPass(!rememberPass)} border />
          <SecurityRow label="Touch ID"          value={touchId}     onToggle={() => setTouchId(!touchId)} border />
        </View>

        <TouchableOpacity
          style={styles.changePassBtn}
          onPress={() => router.push('/auth/forgot-password')}
          activeOpacity={0.8}
        >
          <Text style={styles.changePassText}>Change Password</Text>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

function SecurityRow({ label, value, onToggle, border }: { label: string; value: boolean; onToggle: () => void; border?: boolean }) {
  return (
    <View style={[styles.row, border && styles.rowBorder]}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: '#E5E7EB', true: PRIMARY }}
        thumbColor="#fff"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container:       { flex: 1, backgroundColor: '#F8FAFC' },
  header:          { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 56, paddingHorizontal: 20, paddingBottom: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  backBtn:         { padding: 4 },
  backArrow:       { fontSize: 22, color: '#111' },
  headerTitle:     { fontSize: 17, fontWeight: '700', color: '#111' },
  card:            { backgroundColor: '#fff', marginHorizontal: 16, marginTop: 20, borderRadius: 12, overflow: 'hidden' },
  row:             { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 16 },
  rowBorder:       { borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  rowLabel:        { fontSize: 15, color: '#1E293B', fontWeight: '500' },
  changePassBtn:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#fff', marginHorizontal: 16, marginTop: 12, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 16 },
  changePassText:  { fontSize: 15, color: '#1E293B', fontWeight: '500' },
  chevron:         { fontSize: 20, color: '#CBD5E1' },
});