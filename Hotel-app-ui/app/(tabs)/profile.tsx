// app/(tabs)/profile.tsx
import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, Alert, Modal, ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { Colors } from '@/constants/theme';
import { clearTokens, authAPI } from '@/services/appClient';

const PRIMARY = Colors.primary;

interface MenuItemProps {
  icon: string;
  label: string;
  onPress: () => void;
  danger?: boolean;
}

function MenuItem({ icon, label, onPress, danger }: MenuItemProps) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.menuLeft}>
        <Text style={styles.menuIcon}>{icon}</Text>
        <Text style={[styles.menuLabel, danger && styles.menuLabelDanger]}>{label}</Text>
      </View>
      <Text style={styles.menuChevron}>›</Text>
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const [showLogout, setShowLogout] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [userName, setUserName]     = useState('');
  const [userEmail, setUserEmail]   = useState('');
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    authAPI.getMe()
      .then((data) => {
        setUserName(data.user.name);
        setUserEmail(data.user.email);
      })
      .catch(() => {
        setUserName('Guest');
        setUserEmail('');
      })
      .finally(() => setLoading(false));
  }, []);

  // Build initials from name (e.g. "John Doe" → "JD")
  const initials = userName
    .split(' ')
    .map((n: string) => n.charAt(0).toUpperCase())
    .slice(0, 2)
    .join('');

  // Build handle from email (e.g. "john@gmail.com" → "@john")
  const handle = userEmail ? `@${userEmail.split('@')[0]}` : '';

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await clearTokens();
      setShowLogout(false);
      router.replace('/auth/login');
    } catch {
      Alert.alert('Error', 'Failed to log out.');
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
        <TouchableOpacity onPress={() => router.push('/profile/personal-info')}>
          <Text style={styles.editIcon}>✏️</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarWrap}>
            {loading ? (
              <View style={styles.avatar}>
                <ActivityIndicator color="#fff" />
              </View>
            ) : (
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initials || 'G'}</Text>
              </View>
            )}
          </View>
          <Text style={styles.userName}>{loading ? '...' : userName}</Text>
          <Text style={styles.userHandle}>{loading ? '' : handle}</Text>
        </View>

        {/* Settings */}
        <Text style={styles.sectionLabel}>Setting</Text>
        <View style={styles.menuCard}>
          <MenuItem icon="💳" label="Your Card"       onPress={() => router.push('/profile/your-card')} />
          <MenuItem icon="🔒" label="Security"        onPress={() => router.push('/profile/security')} />
          <MenuItem icon="🔔" label="Notification"    onPress={() => router.push('/profile/notifications')} />
          <MenuItem icon="🌐" label="Languages"       onPress={() => router.push('/profile/language')} />
          <MenuItem icon="❓" label="Help and Support" onPress={() => router.push('/profile/help')} />
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={() => setShowLogout(true)} activeOpacity={0.8}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Logout Modal */}
      <Modal transparent animationType="fade" visible={showLogout} onRequestClose={() => setShowLogout(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalIconWrap}>
              <Text style={styles.modalIcon}>?</Text>
            </View>
            <Text style={styles.modalTitle}>Are You Sure?</Text>
            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalBtnDanger, loggingOut && { opacity: 0.7 }]}
                onPress={handleLogout}
                disabled={loggingOut}
              >
                {loggingOut
                  ? <ActivityIndicator color="#fff" size="small" />
                  : <Text style={styles.modalBtnDangerText}>Log Out</Text>
                }
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalBtnOutline]}
                onPress={() => setShowLogout(false)}
              >
                <Text style={styles.modalBtnOutlineText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container:           { flex: 1, backgroundColor: '#F8FAFC' },
  header:              { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 56, paddingHorizontal: 24, paddingBottom: 16, backgroundColor: '#fff' },
  headerTitle:         { fontSize: 18, fontWeight: '700', color: '#111' },
  editIcon:            { fontSize: 18 },
  avatarSection:       { alignItems: 'center', paddingVertical: 24, backgroundColor: '#fff', marginBottom: 8 },
  avatarWrap:          { marginBottom: 12 },
  avatar:              { width: 72, height: 72, borderRadius: 36, backgroundColor: PRIMARY, alignItems: 'center', justifyContent: 'center' },
  avatarText:          { fontSize: 24, fontWeight: '700', color: '#fff' },
  userName:            { fontSize: 18, fontWeight: '700', color: '#111', marginBottom: 4 },
  userHandle:          { fontSize: 13, color: '#9CA3AF' },
  sectionLabel:        { fontSize: 13, fontWeight: '600', color: '#9CA3AF', paddingHorizontal: 24, paddingTop: 16, paddingBottom: 8 },
  menuCard:            { backgroundColor: '#fff', marginHorizontal: 16, borderRadius: 12, overflow: 'hidden' },
  menuItem:            { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  menuLeft:            { flexDirection: 'row', alignItems: 'center', gap: 12 },
  menuIcon:            { fontSize: 20, width: 28 },
  menuLabel:           { fontSize: 15, color: '#1E293B', fontWeight: '500' },
  menuLabelDanger:     { color: '#EF4444' },
  menuChevron:         { fontSize: 20, color: '#CBD5E1' },
  logoutBtn:           { alignItems: 'center', paddingVertical: 20 },
  logoutText:          { fontSize: 15, color: '#EF4444', fontWeight: '600' },
  modalOverlay:        { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
  modalCard:           { width: '100%', backgroundColor: '#fff', borderRadius: 20, padding: 28, alignItems: 'center', gap: 16 },
  modalIconWrap:       { width: 64, height: 64, borderRadius: 32, backgroundColor: '#FEF3C7', alignItems: 'center', justifyContent: 'center' },
  modalIcon:           { fontSize: 28, color: '#F59E0B', fontWeight: '700' },
  modalTitle:          { fontSize: 18, fontWeight: '700', color: '#111' },
  modalBtns:           { flexDirection: 'row', gap: 12, width: '100%' },
  modalBtn:            { flex: 1, height: 44, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  modalBtnDanger:      { backgroundColor: '#EF4444' },
  modalBtnDangerText:  { color: '#fff', fontWeight: '700', fontSize: 14 },
  modalBtnOutline:     { borderWidth: 1.5, borderColor: PRIMARY },
  modalBtnOutlineText: { color: PRIMARY, fontWeight: '700', fontSize: 14 },
});