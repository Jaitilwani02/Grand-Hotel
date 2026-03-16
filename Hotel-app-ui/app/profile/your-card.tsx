// app/profile/your-card.tsx
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, StatusBar,
} from 'react-native';
import { router } from 'expo-router';
import { Colors } from '@/constants/theme';

const PRIMARY = Colors.primary;

const CARDS = [
  {
    id: '1',
    balance: '$3,242.23',
    number: '**** 4563 4231 4235',
    expiry: '12/4',
    type: 'VISA',
    gradient: ['#2563EB', '#1D4ED8'],
    isDefault: true,
  },
  {
    id: '2',
    balance: '$4,570.80',
    number: '**** 2631 4783 5546',
    expiry: '12/4',
    type: 'MC',
    gradient: ['#1E293B', '#0F172A'],
    isDefault: false,
  },
];

export default function YourCardScreen() {
  const [defaultCard, setDefaultCard] = useState('1');

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Your Card</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {CARDS.map(card => (
          <View key={card.id} style={styles.cardWrap}>
            {/* Card visual */}
            <View style={[styles.card, { backgroundColor: card.gradient[0] }]}>
              <View style={styles.cardTop}>
                <Text style={styles.cardBalanceLabel}>Current Balance</Text>
                <Text style={styles.cardType}>{card.type === 'VISA'
                  ? <Text style={styles.visaText}>VISA</Text>
                  : '⬤⬤'
                }</Text>
              </View>
              <Text style={styles.cardBalance}>{card.balance}</Text>
              <View style={styles.cardBottom}>
                <Text style={styles.cardNumber}>{card.number}</Text>
                <Text style={styles.cardExpiry}>{card.expiry}</Text>
              </View>
            </View>

            {/* Default toggle */}
            <TouchableOpacity
              style={styles.defaultRow}
              onPress={() => setDefaultCard(card.id)}
              activeOpacity={0.8}
            >
              <View style={[styles.radio, defaultCard === card.id && styles.radioActive]}>
                {defaultCard === card.id && <View style={styles.radioDot} />}
              </View>
              <Text style={styles.defaultText}>Use as default payment method</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>

      {/* Add card FAB */}
      <TouchableOpacity style={styles.fab} activeOpacity={0.85}>
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container:        { flex: 1, backgroundColor: '#F8FAFC' },
  header:           { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 56, paddingHorizontal: 20, paddingBottom: 16, backgroundColor: '#F8FAFC' },
  backBtn:          { padding: 4 },
  backArrow:        { fontSize: 22, color: '#111' },
  headerTitle:      { fontSize: 17, fontWeight: '700', color: '#111' },
  scroll:           { padding: 16, gap: 16, paddingBottom: 100 },
  cardWrap:         { gap: 12 },
  card:             { borderRadius: 16, padding: 20, minHeight: 140 },
  cardTop:          { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  cardBalanceLabel: { fontSize: 12, color: 'rgba(255,255,255,0.7)' },
  cardType:         { fontSize: 14 },
  visaText:         { fontSize: 18, fontWeight: '900', color: '#fff', fontStyle: 'italic', letterSpacing: 1 },
  cardBalance:      { fontSize: 26, fontWeight: '700', color: '#fff', marginBottom: 16 },
  cardBottom:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardNumber:       { fontSize: 13, color: 'rgba(255,255,255,0.8)', letterSpacing: 1 },
  cardExpiry:       { fontSize: 13, color: 'rgba(255,255,255,0.8)' },
  defaultRow:       { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 4 },
  radio:            { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: '#D1D5DB', alignItems: 'center', justifyContent: 'center' },
  radioActive:      { borderColor: PRIMARY },
  radioDot:         { width: 10, height: 10, borderRadius: 5, backgroundColor: PRIMARY },
  defaultText:      { fontSize: 13, color: '#6B7280' },
  fab:              { position: 'absolute', bottom: 32, right: 24, width: 52, height: 52, borderRadius: 26, backgroundColor: PRIMARY, alignItems: 'center', justifyContent: 'center', shadowColor: PRIMARY, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 8 },
  fabIcon:          { fontSize: 28, color: '#fff', lineHeight: 32 },
});