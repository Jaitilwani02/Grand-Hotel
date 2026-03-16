// app/profile/privacy.tsx
import React from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, StatusBar,
} from 'react-native';
import { router } from 'expo-router';
import { Colors } from '@/constants/theme';

const LOREM = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nget arcu adipiscing. Elementum justo, laoreet id sem semper cursus magna at erat varius. Etiam auris adipiscing consectetur. Elementum justo, laoreet id sem.';
const LOREM2 = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed nunc volutpat nisi vel scelerisque. Nulla facilisi. Fusce euismod, nisl eget ultricies ultrices, nunc nisl aliquam nunc, quis aliquet nisl nunc eget nisl.';

export default function PrivacyScreen() {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Legal and Policies</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Section title="Terms">{LOREM}</Section>
        <Section title="Changes to the Service and/or Terms:">{LOREM2}</Section>
        <Section title="">{LOREM}</Section>
        <Section title="">{LOREM2}</Section>
        <Section title="">{LOREM}</Section>
      </ScrollView>
    </View>
  );
}

function Section({ title, children }: { title: string; children: string }) {
  return (
    <View style={styles.section}>
      {title ? <Text style={styles.sectionTitle}>{title}</Text> : null}
      <Text style={styles.sectionBody}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: '#fff' },
  header:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 56, paddingHorizontal: 20, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  backBtn:      { padding: 4 },
  backArrow:    { fontSize: 22, color: '#111' },
  headerTitle:  { fontSize: 17, fontWeight: '700', color: '#111' },
  scroll:       { padding: 24 },
  section:      { marginBottom: 20 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#111', marginBottom: 8 },
  sectionBody:  { fontSize: 13, color: '#6B7280', lineHeight: 20 },
});