// app/profile/language.tsx
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, StatusBar,
} from 'react-native';
import { router } from 'expo-router';
import { Colors } from '@/constants/theme';

const PRIMARY = Colors.primary;

const SUGGESTED = ['English (UK)', 'English'];
const OTHERS    = ['Bahasa Indonesia', 'Chinese', 'Croatian', 'Czech', 'Danish', 'Filipino', 'Finnish', 'French', 'German', 'Hindi', 'Italian', 'Japanese', 'Korean', 'Malay', 'Portuguese', 'Russian', 'Spanish', 'Turkish'];

export default function LanguageScreen() {
  const [selected, setSelected] = useState('English (UK)');

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Language</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.groupLabel}>Suggested languages</Text>
        {SUGGESTED.map(lang => (
          <LangRow key={lang} lang={lang} selected={selected === lang} onPress={() => setSelected(lang)} />
        ))}
        <Text style={styles.groupLabel}>Other languages</Text>
        {OTHERS.map(lang => (
          <LangRow key={lang} lang={lang} selected={selected === lang} onPress={() => setSelected(lang)} />
        ))}
      </ScrollView>
    </View>
  );
}

function LangRow({ lang, selected, onPress }: { lang: string; selected: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.langRow} onPress={onPress} activeOpacity={0.7}>
      <Text style={[styles.langText, selected && styles.langTextSelected]}>{lang}</Text>
      {selected && <Text style={styles.checkmark}>✓</Text>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container:        { flex: 1, backgroundColor: '#fff' },
  header:           { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 56, paddingHorizontal: 20, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  backBtn:          { padding: 4 },
  backArrow:        { fontSize: 22, color: '#111' },
  headerTitle:      { fontSize: 17, fontWeight: '700', color: '#111' },
  groupLabel:       { fontSize: 12, fontWeight: '600', color: '#9CA3AF', paddingHorizontal: 24, paddingTop: 20, paddingBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  langRow:          { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' },
  langText:         { fontSize: 15, color: '#374151' },
  langTextSelected: { color: PRIMARY, fontWeight: '600' },
  checkmark:        { fontSize: 16, color: PRIMARY, fontWeight: '700' },
});