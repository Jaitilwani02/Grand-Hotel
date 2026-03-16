// app/(tabs)/index.tsx
import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Image, StatusBar, SafeAreaView, FlatList,
  ActivityIndicator,
} from 'react-native';
import { Colors } from '@/constants/theme';
import { authAPI } from '@/services/appClient';

// ─── Dummy Data ───────────────────────────────────────────────────────────────
const POPULAR = [
  { id: '1', name: 'Serenity Sands',  location: 'Honolulu, HI',  price: 270, rating: 4.0, image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=400&q=80' },
  { id: '2', name: 'Elysian Suites',  location: 'San Diego, CA', price: 320, rating: 3.8, image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&q=80' },
  { id: '3', name: 'Coral Bay Resort',location: 'Miami, FL',     price: 195, rating: 4.5, image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=400&q=80' },
];

const RECOMMENDED = [
  { id: '1', name: 'Serenity Sands', location: 'Honolulu, HI',  price: 270, rating: 4.0, tag: 'Villas',  image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=400&q=80' },
  { id: '2', name: 'Elysian Suites', location: 'New York, NY',  price: 320, rating: 3.8, tag: 'Hotels',  image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&q=80' },
];

const BEST_TODAY = [
  { id: '1', name: 'Tranquil Shores',    location: 'Santa Monica, CA', price: 220, originalPrice: 299, rating: 4.0, image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=400&q=80' },
  { id: '2', name: 'Sapphire Cove Hotel',location: 'Key West, FL',     price: 290, originalPrice: 390, rating: 3.8, image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=400&q=80' },
];

const NEAR_YOU = [
  { id: '1', name: 'The Horizon Retreat', location: 'San Diego, CA', price: 180, rating: 4.2, image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400&q=80' },
  { id: '2', name: 'Pacific Pearl',       location: 'San Diego, CA', price: 210, rating: 4.6, image: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=400&q=80' },
];

const FILTER_TABS = ['All', 'Villas', 'Hotels', 'Apartments'];

// ─── Stars ────────────────────────────────────────────────────────────────────
function Stars({ rating }: { rating: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
      <Text style={{ fontSize: 11, color: '#F59E0B' }}>★</Text>
      <Text style={{ fontSize: 11, color: '#6B7280', fontWeight: '600' }}>{rating.toFixed(1)}</Text>
    </View>
  );
}

// ─── Cards ────────────────────────────────────────────────────────────────────
function PopularCard({ item }: { item: typeof POPULAR[0] }) {
  return (
    <TouchableOpacity style={styles.popularCard} activeOpacity={0.9}>
      <Image source={{ uri: item.image }} style={styles.popularImage} />
      <View style={styles.popularInfo}>
        <Text style={styles.popularName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.popularLocation}>{item.location}</Text>
        <View style={styles.popularBottom}>
          <Stars rating={item.rating} />
          <Text style={styles.popularPrice}><Text style={styles.priceNum}>${item.price}</Text>/night</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

function RecommendedCard({ item }: { item: typeof RECOMMENDED[0] }) {
  return (
    <TouchableOpacity style={styles.recCard} activeOpacity={0.9}>
      <Image source={{ uri: item.image }} style={styles.recImage} />
      <View style={styles.recOverlay}>
        <View style={styles.recTag}><Text style={styles.recTagText}>{item.tag}</Text></View>
        <View style={styles.recBottom}>
          <Text style={styles.recName} numberOfLines={1}>{item.name}</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={styles.recLocation}>{item.location}</Text>
            <Text style={styles.recPrice}>${item.price}/night</Text>
          </View>
          <Stars rating={item.rating} />
        </View>
      </View>
    </TouchableOpacity>
  );
}

function BestTodayCard({ item }: { item: typeof BEST_TODAY[0] }) {
  return (
    <TouchableOpacity style={styles.bestCard} activeOpacity={0.9}>
      <Image source={{ uri: item.image }} style={styles.bestImage} />
      <View style={styles.bestInfo}>
        <Text style={styles.bestName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.bestLocation}>{item.location}</Text>
        <Stars rating={item.rating} />
        <View style={styles.bestPriceRow}>
          <Text style={styles.bestPrice}>${item.price}</Text>
          <Text style={styles.bestOriginal}>${item.originalPrice}</Text>
          <Text style={styles.bestNight}>/night</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

function NearCard({ item }: { item: typeof NEAR_YOU[0] }) {
  return (
    <TouchableOpacity style={styles.nearCard} activeOpacity={0.9}>
      <Image source={{ uri: item.image }} style={styles.nearImage} />
      <View style={styles.nearInfo}>
        <View>
          <Text style={styles.nearName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.nearLocation}>{item.location}</Text>
        </View>
        <View style={styles.nearBottom}>
          <Stars rating={item.rating} />
          <Text style={styles.nearPrice}>${item.price}<Text style={styles.nearNight}>/night</Text></Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

function SectionHeader({ title }: { title: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <TouchableOpacity><Text style={styles.seeAll}>See All</Text></TouchableOpacity>
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [search, setSearch]             = useState('');
  const [userName, setUserName]         = useState('');
  const [loading, setLoading]           = useState(true);

  useEffect(() => {
    authAPI.getMe()
      .then((data) => setUserName(data.user.name))
      .catch(() => setUserName('Guest'))
      .finally(() => setLoading(false));
  }, []);

  const firstName = userName.split(' ')[0];

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerGreeting}>
              Good Morning, {loading ? '...' : firstName} 👋
            </Text>
            <View style={styles.locationRow}>
              <Text style={styles.locationPin}>📍</Text>
              <Text style={styles.locationText}>San Diego, CA</Text>
              <Text style={styles.locationChevron}>›</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.notifBtn}>
              <Text style={styles.notifIcon}>🔔</Text>
            </TouchableOpacity>
            {loading ? (
              <View style={styles.avatarPlaceholder}>
                <ActivityIndicator size="small" color={Colors.primary} />
              </View>
            ) : (
              <View style={styles.avatarInitial}>
                <Text style={styles.avatarInitialText}>
                  {userName ? userName.charAt(0).toUpperCase() : 'G'}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search location, hotel..."
              placeholderTextColor="#9CA3AF"
              value={search}
              onChangeText={setSearch}
            />
          </View>
          <TouchableOpacity style={styles.filterBtn}>
            <Text style={styles.filterIcon}>⊞</Text>
          </TouchableOpacity>
        </View>

        {/* Most Popular */}
        <SectionHeader title="Most Popular" />
        <FlatList
          data={POPULAR}
          keyExtractor={i => i.id}
          renderItem={({ item }) => <PopularCard item={item} />}
          horizontal showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.hList}
        />

        {/* Recommended */}
        <SectionHeader title="Recommended for you" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterTabs}>
          {FILTER_TABS.map(tab => (
            <TouchableOpacity
              key={tab}
              style={[styles.filterTab, activeFilter === tab && styles.filterTabActive]}
              onPress={() => setActiveFilter(tab)}
            >
              <Text style={[styles.filterTabText, activeFilter === tab && styles.filterTabTextActive]}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <FlatList
          data={RECOMMENDED}
          keyExtractor={i => i.id}
          renderItem={({ item }) => <RecommendedCard item={item} />}
          horizontal showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.hList}
        />

        {/* Best Today */}
        <SectionHeader title="Best Today" />
        <FlatList
          data={BEST_TODAY}
          keyExtractor={i => i.id}
          renderItem={({ item }) => <BestTodayCard item={item} />}
          horizontal showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.hList}
        />

        {/* Hotel Near You */}
        <View style={styles.nearHeader}>
          <SectionHeader title="Hotel Near You" />
        </View>
        <TouchableOpacity style={styles.openMapBtn}>
          <Text style={styles.openMapText}>Open Map</Text>
        </TouchableOpacity>

        {NEAR_YOU.map(item => <NearCard key={item.id} item={item} />)}

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: '#fff' },
  scroll: { flex: 1, backgroundColor: '#fff' },

  header:            { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  headerGreeting:    { fontSize: 13, color: '#6B7280', marginBottom: 2 },
  locationRow:       { flexDirection: 'row', alignItems: 'center', gap: 2 },
  locationPin:       { fontSize: 13 },
  locationText:      { fontSize: 15, fontWeight: '700', color: '#111827' },
  locationChevron:   { fontSize: 18, color: '#6B7280', marginLeft: 2 },
  headerRight:       { flexDirection: 'row', alignItems: 'center', gap: 10 },
  notifBtn:          { width: 38, height: 38, borderRadius: 19, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' },
  notifIcon:         { fontSize: 17 },
  avatarPlaceholder: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' },
  avatarInitial:     { width: 38, height: 38, borderRadius: 19, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  avatarInitialText: { fontSize: 16, fontWeight: '700', color: '#fff' },

  searchRow:   { flexDirection: 'row', paddingHorizontal: 20, gap: 10, marginBottom: 20 },
  searchBox:   { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#F3F4F6', borderRadius: 12, paddingHorizontal: 14, height: 48 },
  searchIcon:  { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 14, color: '#111827' },
  filterBtn:   { width: 48, height: 48, borderRadius: 12, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  filterIcon:  { fontSize: 20, color: '#fff' },

  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 12 },
  sectionTitle:  { fontSize: 16, fontWeight: '700', color: '#111827' },
  seeAll:        { fontSize: 13, color: Colors.primary, fontWeight: '600' },
  hList:         { paddingHorizontal: 20, paddingBottom: 20, gap: 12 },

  popularCard:     { width: 160, borderRadius: 14, backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3, overflow: 'hidden' },
  popularImage:    { width: '100%', height: 110, backgroundColor: '#E5E7EB' },
  popularInfo:     { padding: 10, gap: 3 },
  popularName:     { fontSize: 13, fontWeight: '700', color: '#111827' },
  popularLocation: { fontSize: 11, color: '#9CA3AF' },
  popularBottom:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  popularPrice:    { fontSize: 11, color: '#9CA3AF' },
  priceNum:        { fontSize: 13, fontWeight: '700', color: Colors.primary },

  filterTabs:          { paddingHorizontal: 20, gap: 8, marginBottom: 14 },
  filterTab:           { paddingHorizontal: 18, paddingVertical: 7, borderRadius: 20, backgroundColor: '#F3F4F6' },
  filterTabActive:     { backgroundColor: Colors.primary },
  filterTabText:       { fontSize: 13, fontWeight: '600', color: '#6B7280' },
  filterTabTextActive: { color: '#fff' },

  recCard:    { width: 220, height: 160, borderRadius: 16, overflow: 'hidden' },
  recImage:   { width: '100%', height: '100%', backgroundColor: '#E5E7EB' },
  recOverlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'space-between', padding: 12, backgroundColor: 'rgba(0,0,0,0.25)' },
  recTag:     { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.25)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  recTagText: { fontSize: 11, color: '#fff', fontWeight: '600' },
  recBottom:  { gap: 3 },
  recName:    { fontSize: 14, fontWeight: '700', color: '#fff' },
  recLocation:{ fontSize: 11, color: 'rgba(255,255,255,0.8)' },
  recPrice:   { fontSize: 12, fontWeight: '700', color: '#fff' },

  bestCard:     { width: 200, borderRadius: 14, backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3, overflow: 'hidden' },
  bestImage:    { width: '100%', height: 120, backgroundColor: '#E5E7EB' },
  bestInfo:     { padding: 10, gap: 4 },
  bestName:     { fontSize: 13, fontWeight: '700', color: '#111827' },
  bestLocation: { fontSize: 11, color: '#9CA3AF' },
  bestPriceRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  bestPrice:    { fontSize: 15, fontWeight: '800', color: Colors.primary },
  bestOriginal: { fontSize: 12, color: '#9CA3AF', textDecorationLine: 'line-through' },
  bestNight:    { fontSize: 11, color: '#9CA3AF' },

  nearHeader:  { position: 'relative' },
  openMapBtn:  { position: 'absolute', right: 20, top: -30, backgroundColor: '#EFF6FF', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  openMapText: { fontSize: 12, color: Colors.primary, fontWeight: '600' },
  nearCard:    { flexDirection: 'row', marginHorizontal: 20, marginBottom: 12, borderRadius: 14, backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 8, elevation: 3, overflow: 'hidden' },
  nearImage:   { width: 90, height: 90, backgroundColor: '#E5E7EB' },
  nearInfo:    { flex: 1, padding: 12, justifyContent: 'space-between' },
  nearName:    { fontSize: 14, fontWeight: '700', color: '#111827' },
  nearLocation:{ fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  nearBottom:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nearPrice:   { fontSize: 14, fontWeight: '800', color: Colors.primary },
  nearNight:   { fontSize: 11, fontWeight: '400', color: '#9CA3AF' },
});