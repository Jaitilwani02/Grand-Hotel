// app/profile/personal-info.tsx
import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert, ActivityIndicator, StatusBar,
} from 'react-native';
import { router } from 'expo-router';
import { Colors } from '@/constants/theme';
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
  const [name, setName]       = useState('');
  const [email, setEmail]     = useState('');
  const [phone, setPhone]     = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);

  // Load real user data on mount
  useEffect(() => {
    authAPI.getMe()
      .then((data) => {
        setName(data.user.name   || '');
        setEmail(data.user.email || '');
        setPhone(data.user.phone || '');
      })
      .catch(() => Alert.alert('Error', 'Failed to load profile.'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Validation', 'Name cannot be empty.');
      return;
    }
    setSaving(true);
    try {
      await authAPI.updateProfile(name.trim(), phone.trim());
      Alert.alert('Saved', 'Your profile has been updated.');
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to save.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={PRIMARY} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Personal Info</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        <Field
          label="Full Name"
          value={name}
          onChangeText={setName}
          placeholder="Your full name"
        />
        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="Email address"
          keyboardType="email-address"
          editable={false}
        />
        <Field
          label="Phone Number"
          value={phone}
          onChangeText={setPhone}
          placeholder="e.g. +1 9001234567"
          keyboardType="phone-pad"
        />

        <TouchableOpacity
          style={[styles.saveBtn, saving && { opacity: 0.75 }]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.85}
        >
          {saving
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.saveBtnText}>Save Changes</Text>
          }
        </TouchableOpacity>

        <Text style={styles.emailNote}>
          * Email cannot be changed. Contact support if needed.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container:        { flex: 1, backgroundColor: '#fff' },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  header:           { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 56, paddingHorizontal: 20, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  backBtn:          { padding: 4 },
  backArrow:        { fontSize: 22, color: '#111' },
  headerTitle:      { fontSize: 17, fontWeight: '700', color: '#111' },
  scroll:           { padding: 24, gap: 16 },
  fieldWrap:        { gap: 6 },
  label:            { fontSize: 13, fontWeight: '600', color: '#374151' },
  input:            { height: 48, borderRadius: 8, borderWidth: 1, borderColor: '#E5E7EB', paddingHorizontal: 14, fontSize: 14, color: '#111', backgroundColor: '#FAFAFA' },
  inputFocused:     { borderColor: PRIMARY, backgroundColor: '#fff' },
  inputDisabled:    { backgroundColor: '#F5F5F5', color: '#9CA3AF' },
  saveBtn:          { marginTop: 16, height: 50, borderRadius: 8, backgroundColor: PRIMARY, alignItems: 'center', justifyContent: 'center' },
  saveBtnText:      { fontSize: 15, fontWeight: '600', color: '#fff' },
  emailNote:        { fontSize: 12, color: '#9CA3AF', textAlign: 'center', marginTop: 8 },
});