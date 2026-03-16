// app/(tabs)/explore.tsx
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Image, StatusBar, SafeAreaView, FlatList,
} from 'react-native';
import { Colors } from '@/constants/theme';

// ─── Dummy Data ───────────────────────────────────────────────────────────────
const RECENT_SEARCHES = [
  { id: '1', name: 'Golden Sands Retreat' },
  { id: '2', name: 'Crystal Peak Lodge' },
  { id: '3', name: 'Coral Bay Resort' },
];

const RECENTLY_VIEWED = [
  {
    id: '1',
    name: 'Mystic Palms',
    location: 'Key West, FL',
    price: 230,
    rating: 4.0,
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400&q=80',
  },
  {
    id: '2',
    name: 'Sapphire Cove Hotel',
    location: 'Key West, FL',
    price: 290,
    rating: 3.8,
    image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=400&q=80',
  },
  {
    id: '3',
    name: 'Elysian Suites',
    location: 'San Diego, CA',
    price: 320,
    rating: 3.8,
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&q=80',
  },
];

const SEARCH_RESULTS = [
  {
    id: '1',
    name: 'Sapphire Cove Hotel',
    location: 'Key West, FL',
    price: 290,
    rating: 3.8,
    beds: 3,
    baths: 3,
    image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=400&q=80',
  },
  {
    id: '2',
    name: 'Breeze Hill Hotel',
    location: 'Palm Springs, CA',
    price: 180,
    rating: 4.1,
    beds: 2,
    baths: 3,
    image: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=400&q=80',
  },
  {
    id: '3',
    name: 'Elysian Suites',
    location: 'San Diego, CA',
    price: 320,
    rating: 3.8,
    beds: 4,
    baths: 2,
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&q=80',
  },
  {
    id: '4',
    name: 'Golden Sands Retreat',
    location: 'Malibu, CA',
    price: 410,
    rating: 4.7,
    beds: 3,
    baths: 2,
    image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=400&q=80',
  },
];

// ─── Stars ────────────────────────────────────────────────────────────────────
function Stars({ rating }: { rating: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
      <Text style={{ fontSize: 12, color: '#F59E0B' }}>★</Text>
      <Text style={{ fontSize: 12, color: '#6B7280', fontWeight: '600' }}>{rating.toFixed(1)}</Text>
    </View>
  );
}

// ─── Recently Viewed Card ─────────────────────────────────────────────────────
function RecentCard({ item }: { item: typeof RECENTLY_VIEWED[0] }) {
  return (
    <TouchableOpacity style={styles.recentCard} activeOpacity={0.9}>
      <Image source={{ uri: item.image }} style={styles.recentImage} />
      <View style={styles.recentInfo}>
        <Text style={styles.recentName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.recentLocation}>{item.location}</Text>
        <View style={styles.recentBottom}>
          <Stars rating={item.rating} />
          <Text style={styles.recentPrice}><Text style={styles.recentPriceNum}>${item.price}</Text>/night</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

// ─── Search Result Card ───────────────────────────────────────────────────────
function ResultCard({ item }: { item: typeof SEARCH_RESULTS[0] }) {
  return (
    <TouchableOpacity style={styles.resultCard} activeOpacity={0.9}>
      <Image source={{ uri: item.image }} style={styles.resultImage} />
      <View style={styles.resultInfo}>
        <View>
          <Text style={styles.resultName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.resultLocation}>{item.location}</Text>
          <View style={styles.resultMeta}>
            <Text style={styles.metaText}>🛏 {item.beds} bed</Text>
            <Text style={styles.metaDot}>·</Text>
            <Text style={styles.metaText}>🚿 {item.baths} bathroom</Text>
          </View>
        </View>
        <View style={styles.resultBottom}>
          <Stars rating={item.rating} />
          <Text style={styles.resultPrice}>${item.price}<Text style={styles.resultNight}>/night</Text></Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function ExploreScreen() {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = (text: string) => {
    setQuery(text);
    setIsSearching(text.length > 0);
  };

  const clearSearch = () => {
    setQuery('');
    setIsSearching(false);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Top Bar */}
      <View style={styles.topBar}>
        <Text style={styles.topTitle}>Search</Text>
        <TouchableOpacity style={styles.notifBtn}>
          <Text style={styles.notifIcon}>🔔</Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search location, hotel..."
            placeholderTextColor="#9CA3AF"
            value={query}
            onChangeText={handleSearch}
            autoCorrect={false}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={clearSearch}>
              <Text style={styles.clearIcon}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity style={styles.filterBtn}>
          <Text style={styles.filterIcon}>⊞</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>

        {!isSearching ? (
          <>
            {/* Recent Searches */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Searches</Text>
              <TouchableOpacity><Text style={styles.clearAll}>Clear All</Text></TouchableOpacity>
            </View>

            {RECENT_SEARCHES.map(item => (
              <TouchableOpacity key={item.id} style={styles.recentSearchRow} onPress={() => handleSearch(item.name)}>
                <View style={styles.recentSearchIcon}>
                  <Text style={{ fontSize: 14 }}>🕐</Text>
                </View>
                <Text style={styles.recentSearchText}>{item.name}</Text>
                <Text style={styles.recentSearchArrow}>›</Text>
              </TouchableOpacity>
            ))}

            {/* Recently Viewed */}
            <View style={[styles.sectionHeader, { marginTop: 20 }]}>
              <Text style={styles.sectionTitle}>Recently Viewed</Text>
              <TouchableOpacity><Text style={styles.seeAll}>See All</Text></TouchableOpacity>
            </View>

            <FlatList
              data={RECENTLY_VIEWED}
              keyExtractor={i => i.id}
              renderItem={({ item }) => <RecentCard item={item} />}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.hList}
            />
          </>
        ) : (
          <>
            {/* Search Results */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                {SEARCH_RESULTS.length} results found
              </Text>
            </View>

            {SEARCH_RESULTS.map(item => (
              <ResultCard key={item.id} item={item} />
            ))}
          </>
        )}

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  scroll: { flex: 1 },

  // Top
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  topTitle: { fontSize: 22, fontWeight: '800', color: '#111827' },
  notifBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' },
  notifIcon: { fontSize: 17 },

  // Search
  searchRow: { flexDirection: 'row', paddingHorizontal: 20, gap: 10, marginBottom: 20 },
  searchBox: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#F3F4F6', borderRadius: 12, paddingHorizontal: 14, height: 48 },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 14, color: '#111827' },
  clearIcon: { fontSize: 14, color: '#9CA3AF', paddingLeft: 8 },
  filterBtn: { width: 48, height: 48, borderRadius: 12, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  filterIcon: { fontSize: 20, color: '#fff' },

  // Section
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#111827' },
  seeAll: { fontSize: 13, color: Colors.primary, fontWeight: '600' },
  clearAll: { fontSize: 13, color: '#EF4444', fontWeight: '600' },
  hList: { paddingHorizontal: 20, gap: 12, paddingBottom: 20 },

  // Recent Searches
  recentSearchRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  recentSearchIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  recentSearchText: { flex: 1, fontSize: 14, color: '#374151', fontWeight: '500' },
  recentSearchArrow: { fontSize: 20, color: '#9CA3AF' },

  // Recently Viewed Card
  recentCard: { width: 160, borderRadius: 14, backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3, overflow: 'hidden' },
  recentImage: { width: '100%', height: 110, backgroundColor: '#E5E7EB' },
  recentInfo: { padding: 10, gap: 3 },
  recentName: { fontSize: 13, fontWeight: '700', color: '#111827' },
  recentLocation: { fontSize: 11, color: '#9CA3AF' },
  recentBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  recentPrice: { fontSize: 11, color: '#9CA3AF' },
  recentPriceNum: { fontSize: 13, fontWeight: '700', color: Colors.primary },

  // Result Card
  resultCard: { flexDirection: 'row', marginHorizontal: 20, marginBottom: 14, borderRadius: 16, backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 10, elevation: 4, overflow: 'hidden' },
  resultImage: { width: 110, height: 120, backgroundColor: '#E5E7EB' },
  resultInfo: { flex: 1, padding: 12, justifyContent: 'space-between' },
  resultName: { fontSize: 14, fontWeight: '700', color: '#111827' },
  resultLocation: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  resultMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
  metaText: { fontSize: 11, color: '#6B7280' },
  metaDot: { fontSize: 11, color: '#D1D5DB' },
  resultBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  resultPrice: { fontSize: 16, fontWeight: '800', color: Colors.primary },
  resultNight: { fontSize: 11, fontWeight: '400', color: '#9CA3AF' },
});