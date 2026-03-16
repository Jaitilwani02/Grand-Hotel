// app/profile/personal-info.tsx
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert, ActivityIndicator, StatusBar,
} from 'react-native';
import { router } from 'expo-router';
import { Colors, FontSize } from '@/constants/theme';
import { authAPI } from '@/services/appClient';

const PRIMARY = Colors.primary;

function Field({ label, value, onChangeText, placeholder, keyboardType = 'default', editable = true }: any) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, focused && styles.inputFocused, !editable && styles.inputDisabled]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#C0C4CC"
        keyboardType={keyboardType}
        editable={editable}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
    </View>
  );
}

export default function PersonalInfoScreen() {
  const [firstName, setFirstName] = useState('Gustavo');
  const [lastName, setLastName]   = useState('Lipshut');
  const [email, setEmail]         = useState('Gustavolip@hotmail.com');
  const [phone, setPhone]         = useState('+1 9003450');
  const [loading, setLoading]     = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      // TODO: wire to update profile endpoint when built
      await new Promise(r => setTimeout(r, 800)); // simulate
      Alert.alert('Saved', 'Your profile has been updated.');
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to save.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Personal Info</Text>
        <TouchableOpacity>
          <Text style={styles.editIcon}>✏️</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Field label="First Name" value={firstName} onChangeText={setFirstName} placeholder="First name" />
        <Field label="Last Name"  value={lastName}  onChangeText={setLastName}  placeholder="Last name" />
        <Field label="Email"      value={email}     onChangeText={setEmail}     placeholder="Email" keyboardType="email-address" />
        <Field label="Phone"      value={phone}     onChangeText={setPhone}     placeholder="Phone number" keyboardType="phone-pad" />

        <TouchableOpacity
          style={[styles.saveBtn, loading && { opacity: 0.75 }]}
          onPress={handleSave}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.saveBtnText}>Save Changes</Text>
          }
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: '#fff' },
  header:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 56, paddingHorizontal: 20, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  backBtn:      { padding: 4 },
  backArrow:    { fontSize: 22, color: '#111' },
  headerTitle:  { fontSize: 17, fontWeight: '700', color: '#111' },
  editIcon:     { fontSize: 18 },
  scroll:       { padding: 24, gap: 16 },
  fieldWrap:    { gap: 6 },
  label:        { fontSize: 13, fontWeight: '600', color: '#374151' },
  input:        { height: 48, borderRadius: 8, borderWidth: 1, borderColor: '#E5E7EB', paddingHorizontal: 14, fontSize: 14, color: '#111', backgroundColor: '#FAFAFA' },
  inputFocused: { borderColor: PRIMARY, backgroundColor: '#fff' },
  inputDisabled:{ backgroundColor: '#F5F5F5', color: '#9CA3AF' },
  saveBtn:      { marginTop: 16, height: 50, borderRadius: 8, backgroundColor: '#E5E7EB', alignItems: 'center', justifyContent: 'center' },
  saveBtnText:  { fontSize: 15, fontWeight: '600', color: '#6B7280' },
});