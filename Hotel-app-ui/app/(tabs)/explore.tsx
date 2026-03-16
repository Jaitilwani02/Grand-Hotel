// app/(tabs)/explore.tsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Image, StatusBar, SafeAreaView, FlatList,
  ActivityIndicator,
} from 'react-native';
import { Colors } from '@/constants/theme';
import { hotelAPI } from '@/services/appClient';

interface Hotel {
  id: string;
  name: string;
  location: string;
  price: number;
  rating: number;
  image: string;
  category: string;
  beds: number;
  baths: number;
}

function Stars({ rating }: { rating: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
      <Text style={{ fontSize: 12, color: '#F59E0B' }}>★</Text>
      <Text style={{ fontSize: 12, color: '#6B7280', fontWeight: '600' }}>{rating.toFixed(1)}</Text>
    </View>
  );
}

function RecentCard({ item }: { item: Hotel }) {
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

function ResultCard({ item }: { item: Hotel }) {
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

export default function ExploreScreen() {
  const [query, setQuery]               = useState('');
  const [isSearching, setIsSearching]   = useState(false);
  const [results, setResults]           = useState<Hotel[]>([]);
  const [allHotels, setAllHotels]       = useState<Hotel[]>([]);
  const [loading, setLoading]           = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // Load all hotels on mount for "recently viewed"
  useEffect(() => {
    hotelAPI.getHotels({})
      .then((data) => setAllHotels(data.hotels))
      .catch(() => {})
      .finally(() => setInitialLoading(false));
  }, []);

  // Search with debounce
  useEffect(() => {
    if (!query.trim()) {
      setIsSearching(false);
      setResults([]);
      return;
    }

    setIsSearching(true);
    setLoading(true);

    const timer = setTimeout(() => {
      hotelAPI.getHotels({ search: query })
        .then((data) => setResults(data.hotels))
        .catch(() => setResults([]))
        .finally(() => setLoading(false));
    }, 500); // debounce 500ms

    return () => clearTimeout(timer);
  }, [query]);

  const clearSearch = () => {
    setQuery('');
    setIsSearching(false);
    setResults([]);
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
            onChangeText={setQuery}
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
            {/* All Hotels */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>All Hotels</Text>
              <Text style={styles.countText}>{allHotels.length} found</Text>
            </View>

            {initialLoading ? (
              <View style={styles.loadingCenter}>
                <ActivityIndicator size="large" color={Colors.primary} />
              </View>
            ) : allHotels.length === 0 ? (
              <View style={styles.loadingCenter}>
                <Text style={styles.emptyText}>No hotels added yet.</Text>
                <Text style={styles.emptySubText}>Add hotels via the API to see them here.</Text>
              </View>
            ) : (
              <FlatList
                data={allHotels}
                keyExtractor={i => i.id}
                renderItem={({ item }) => <RecentCard item={item} />}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.hList}
              />
            )}
          </>
        ) : (
          <>
            {/* Search Results */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                {loading ? 'Searching...' : `${results.length} results found`}
              </Text>
            </View>

            {loading ? (
              <View style={styles.loadingCenter}>
                <ActivityIndicator size="large" color={Colors.primary} />
              </View>
            ) : results.length === 0 ? (
              <View style={styles.loadingCenter}>
                <Text style={styles.emptyText}>No hotels found for "{query}"</Text>
              </View>
            ) : (
              results.map(item => <ResultCard key={item.id} item={item} />)
            )}
          </>
        )}

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: '#fff' },
  scroll: { flex: 1 },

  topBar:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  topTitle:  { fontSize: 22, fontWeight: '800', color: '#111827' },
  notifBtn:  { width: 38, height: 38, borderRadius: 19, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' },
  notifIcon: { fontSize: 17 },

  searchRow:   { flexDirection: 'row', paddingHorizontal: 20, gap: 10, marginBottom: 20 },
  searchBox:   { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#F3F4F6', borderRadius: 12, paddingHorizontal: 14, height: 48 },
  searchIcon:  { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 14, color: '#111827' },
  clearIcon:   { fontSize: 14, color: '#9CA3AF', paddingLeft: 8 },
  filterBtn:   { width: 48, height: 48, borderRadius: 12, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  filterIcon:  { fontSize: 20, color: '#fff' },

  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 12 },
  sectionTitle:  { fontSize: 16, fontWeight: '700', color: '#111827' },
  countText:     { fontSize: 13, color: '#9CA3AF' },
  hList:         { paddingHorizontal: 20, gap: 12, paddingBottom: 20 },

  loadingCenter: { paddingVertical: 60, alignItems: 'center', gap: 8 },
  emptyText:     { fontSize: 15, color: '#374151', fontWeight: '600' },
  emptySubText:  { fontSize: 13, color: '#9CA3AF', textAlign: 'center', paddingHorizontal: 40 },

  recentCard:     { width: 160, borderRadius: 14, backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3, overflow: 'hidden' },
  recentImage:    { width: '100%', height: 110, backgroundColor: '#E5E7EB' },
  recentInfo:     { padding: 10, gap: 3 },
  recentName:     { fontSize: 13, fontWeight: '700', color: '#111827' },
  recentLocation: { fontSize: 11, color: '#9CA3AF' },
  recentBottom:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  recentPrice:    { fontSize: 11, color: '#9CA3AF' },
  recentPriceNum: { fontSize: 13, fontWeight: '700', color: Colors.primary },

  resultCard:    { flexDirection: 'row', marginHorizontal: 20, marginBottom: 14, borderRadius: 16, backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 10, elevation: 4, overflow: 'hidden' },
  resultImage:   { width: 110, height: 120, backgroundColor: '#E5E7EB' },
  resultInfo:    { flex: 1, padding: 12, justifyContent: 'space-between' },
  resultName:    { fontSize: 14, fontWeight: '700', color: '#111827' },
  resultLocation:{ fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  resultMeta:    { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
  metaText:      { fontSize: 11, color: '#6B7280' },
  metaDot:       { fontSize: 11, color: '#D1D5DB' },
  resultBottom:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  resultPrice:   { fontSize: 16, fontWeight: '800', color: Colors.primary },
  resultNight:   { fontSize: 11, fontWeight: '400', color: '#9CA3AF' },
});
