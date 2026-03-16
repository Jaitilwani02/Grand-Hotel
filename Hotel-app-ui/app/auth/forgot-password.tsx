// app/auth/forgot-password.tsx
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  StatusBar, KeyboardAvoidingView, Platform,
  Alert, ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { Colors, FontSize } from '../../constants/theme';
import { authAPI } from '../../services/appClient';

const PRIMARY = Colors.primary;

export default function ForgotPasswordScreen() {
  const [email, setEmail]     = useState('');
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);
  const [sent, setSent]       = useState(false);

  const handleSubmit = async () => {
    if (!email) {
      Alert.alert('Required', 'Please enter your email address.');
      return;
    }
    setLoading(true);
    try {
      await authAPI.forgotPassword(email);
      setSent(true);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <TouchableOpacity style={styles.back} onPress={() => router.back()}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <View style={styles.successContent}>
          <Text style={styles.successIcon}>📬</Text>
          <Text style={styles.title}>Check Your Inbox</Text>
          <Text style={styles.subtitle}>
            We sent a password reset link to{'\n'}
            <Text style={{ color: PRIMARY, fontWeight: '600' }}>{email}</Text>
          </Text>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => router.replace('/auth/login')}>
            <Text style={styles.primaryBtnText}>Back to Sign In</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setSent(false)}>
            <Text style={styles.retryLink}>Try a different email</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <TouchableOpacity style={styles.back} onPress={() => router.back()}>
        <Text style={styles.backArrow}>←</Text>
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={styles.title}>Forgot Password</Text>
        <Text style={styles.subtitle}>Recover your account password</Text>

        <View style={styles.fieldWrap}>
          <Text style={styles.label}>E-mail</Text>
          <TextInput
            style={[styles.input, focused && styles.inputFocused]}
            placeholder="Enter your email"
            placeholderTextColor="#C0C4CC"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
          />
        </View>

        <TouchableOpacity
          style={[styles.primaryBtn, loading && { opacity: 0.75 }]}
          onPress={handleSubmit}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryBtnText}>Next</Text>}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: '#fff' },
  back:           { paddingTop: 56, paddingHorizontal: 24, paddingBottom: 8 },
  backArrow:      { fontSize: 22, color: '#111' },
  content:        { flex: 1, paddingHorizontal: 24, paddingTop: 16 },
  title:          { fontSize: 26, fontWeight: '700', color: '#111', letterSpacing: -0.5, marginBottom: 6 },
  subtitle:       { fontSize: 13, color: '#9CA3AF', marginBottom: 32 },
  fieldWrap:      { gap: 6, marginBottom: 24 },
  label:          { fontSize: 13, fontWeight: '600', color: '#374151' },
  input:          { height: 48, borderRadius: 8, borderWidth: 1, borderColor: '#E5E7EB', paddingHorizontal: 14, fontSize: 14, color: '#111', backgroundColor: '#FAFAFA' },
  inputFocused:   { borderColor: PRIMARY, backgroundColor: '#fff' },
  primaryBtn:     { height: 50, borderRadius: 8, backgroundColor: PRIMARY, alignItems: 'center', justifyContent: 'center', shadowColor: PRIMARY, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 6 },
  primaryBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  successContent: { flex: 1, alignItems: 'center', paddingHorizontal: 24, paddingTop: 60, gap: 16 },
  successIcon:    { fontSize: 48, marginBottom: 8 },
  retryLink:      { fontSize: 13, color: '#9CA3AF', textDecorationLine: 'underline' },
});