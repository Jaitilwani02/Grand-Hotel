// app/profile/help.tsx
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, TextInput, StatusBar, LayoutAnimation,
} from 'react-native';
import { router } from 'expo-router';
import { Colors } from '@/constants/theme';

const PRIMARY = Colors.primary;

const FAQS = [
  { q: 'Lorem ipsum dolor sit amet',  a: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nam vel scelerisque nunc. Veh officia consequat diam erat, exet. Aenean posuere mi nec erat ornare consequat vel nimmal erat.' },
  { q: 'Lorem ipsum dolor sit amet',  a: 'Fusce euismod, nisl eget ultricies ultrices, nunc nisl aliquam nunc, quis aliquet nisl nunc eget nisl.' },
  { q: 'Lorem ipsum dolor sit amet',  a: 'Pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas.' },
  { q: 'Lorem ipsum dolor sit amet',  a: 'Curabitur pretium tincidunt lacus. Nulla gravida orci a odio, et tempus feugiat.' },
];

export default function HelpScreen() {
  const [search, setSearch]   = useState('');
  const [expanded, setExpanded] = useState<number | null>(null);

  const toggle = (i: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded(expanded === i ? null : i);
  };

  const filtered = FAQS.filter(f => f.q.toLowerCase().includes(search.toLowerCase()));

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Help and Support</Text>
        <View style={{ width: 28 }} />
      </View>

      {/* Search */}
      <View style={styles.searchWrap}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search..."
          placeholderTextColor="#C0C4CC"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {filtered.map((faq, i) => (
          <TouchableOpacity
            key={i}
            style={styles.faqItem}
            onPress={() => toggle(i)}
            activeOpacity={0.8}
          >
            <View style={styles.faqHeader}>
              <Text style={styles.faqQ}>{faq.q}</Text>
              <Text style={styles.faqChevron}>{expanded === i ? '∧' : '∨'}</Text>
            </View>
            {expanded === i && (
              <Text style={styles.faqA}>{faq.a}</Text>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container:   { flex: 1, backgroundColor: '#F8FAFC' },
  header:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 56, paddingHorizontal: 20, paddingBottom: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  backBtn:     { padding: 4 },
  backArrow:   { fontSize: 22, color: '#111' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#111' },
  searchWrap:  { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', marginHorizontal: 16, marginVertical: 12, borderRadius: 10, paddingHorizontal: 12, borderWidth: 1, borderColor: '#E5E7EB', height: 44 },
  searchIcon:  { fontSize: 15, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 14, color: '#111' },
  scroll:      { padding: 16, gap: 10 },
  faqItem:     { backgroundColor: '#fff', borderRadius: 10, padding: 16, borderWidth: 1, borderColor: '#F1F5F9' },
  faqHeader:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  faqQ:        { fontSize: 14, fontWeight: '600', color: '#1E293B', flex: 1, marginRight: 8 },
  faqChevron:  { fontSize: 14, color: '#9CA3AF' },
  faqA:        { fontSize: 13, color: '#6B7280', lineHeight: 20, marginTop: 10 },
});