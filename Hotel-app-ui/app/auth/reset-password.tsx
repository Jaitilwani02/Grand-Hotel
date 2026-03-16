// app/auth/reset-password.tsx
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  StatusBar, KeyboardAvoidingView, Platform,
  Alert, ActivityIndicator, Modal,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Colors, FontSize } from '../../constants/theme';
import { authAPI } from '../../services/appClient';

const PRIMARY = Colors.primary;

export default function ResetPasswordScreen() {
  const { token } = useLocalSearchParams<{ token: string }>();

  const [newPassword, setNewPassword]     = useState('');
  const [confirmPassword, setConfirm]     = useState('');
  const [showNew, setShowNew]             = useState(false);
  const [showConfirm, setShowConfirm]     = useState(false);
  const [newFocused, setNewFocused]       = useState(false);
  const [confirmFocused, setConfirmFocused] = useState(false);
  const [loading, setLoading]             = useState(false);
  const [showSuccess, setShowSuccess]     = useState(false);

  const handleNext = async () => {
    if (!newPassword || !confirmPassword) {
      Alert.alert('Missing Fields', 'Please fill in both fields.');
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert('Weak Password', 'Password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Mismatch', 'Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await authAPI.resetPassword(token, newPassword);
      setShowSuccess(true);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Back */}
      <TouchableOpacity style={styles.back} onPress={() => router.back()}>
        <Text style={styles.backArrow}>←</Text>
      </TouchableOpacity>

      <View style={styles.content}>
        {/* Title */}
        <Text style={styles.title}>Create a{'\n'}New Password</Text>
        <Text style={styles.subtitle}>Enter your new password</Text>

        {/* New Password */}
        <View style={styles.fieldWrap}>
          <Text style={styles.label}>New Password</Text>
          <View style={[styles.inputRow, newFocused && styles.inputFocused]}>
            <TextInput
              style={styles.input}
              placeholder="Enter new password"
              placeholderTextColor="#C0C4CC"
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry={!showNew}
              autoCapitalize="none"
              onFocus={() => setNewFocused(true)}
              onBlur={() => setNewFocused(false)}
            />
            <TouchableOpacity onPress={() => setShowNew(!showNew)} style={styles.eyeBtn}>
              <Text style={styles.eyeIcon}>{showNew ? '👁️' : '🙈'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Confirm Password */}
        <View style={styles.fieldWrap}>
          <Text style={styles.label}>Confirm Password</Text>
          <View style={[styles.inputRow, confirmFocused && styles.inputFocused]}>
            <TextInput
              style={styles.input}
              placeholder="Confirm your password"
              placeholderTextColor="#C0C4CC"
              value={confirmPassword}
              onChangeText={setConfirm}
              secureTextEntry={!showConfirm}
              autoCapitalize="none"
              onFocus={() => setConfirmFocused(true)}
              onBlur={() => setConfirmFocused(false)}
            />
            <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)} style={styles.eyeBtn}>
              <Text style={styles.eyeIcon}>{showConfirm ? '👁️' : '🙈'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Next Button */}
        <TouchableOpacity
          style={[styles.nextBtn, loading && { opacity: 0.75 }]}
          onPress={handleNext}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.nextBtnText}>Next</Text>
          }
        </TouchableOpacity>
      </View>

      {/* ── Success Modal ───────────────────────────────────────────────────── */}
      <Modal transparent animationType="fade" visible={showSuccess}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            {/* Green check circle */}
            <View style={styles.successCircle}>
              <Text style={styles.successCheck}>✓</Text>
            </View>

            <Text style={styles.modalTitle}>Success</Text>
            <Text style={styles.modalSub}>
              Your password is successfully{'\n'}created
            </Text>

            <TouchableOpacity
              style={styles.continueBtn}
              onPress={() => {
                setShowSuccess(false);
                router.replace('/auth/login');
              }}
              activeOpacity={0.85}
            >
              <Text style={styles.continueBtnText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: '#fff' },
  back:          { paddingTop: 56, paddingHorizontal: 24, paddingBottom: 8 },
  backArrow:     { fontSize: 22, color: '#111' },
  content:       { flex: 1, paddingHorizontal: 24, paddingTop: 16 },

  // Title
  title:         { fontSize: 26, fontWeight: '700', color: '#111', textAlign: 'center', lineHeight: 34, letterSpacing: -0.5, marginBottom: 8 },
  subtitle:      { fontSize: 13, color: '#9CA3AF', textAlign: 'center', marginBottom: 36 },

  // Fields
  fieldWrap:     { gap: 6, marginBottom: 20 },
  label:         { fontSize: 13, fontWeight: '600', color: '#374151' },
  inputRow:      { flexDirection: 'row', alignItems: 'center', height: 48, borderRadius: 8, borderWidth: 1, borderColor: '#E5E7EB', paddingHorizontal: 14, backgroundColor: '#FAFAFA' },
  inputFocused:  { borderColor: PRIMARY, backgroundColor: '#fff' },
  input:         { flex: 1, fontSize: 14, color: '#111' },
  eyeBtn:        { paddingLeft: 8 },
  eyeIcon:       { fontSize: 16 },

  // Button
  nextBtn:       { height: 50, borderRadius: 8, backgroundColor: PRIMARY, alignItems: 'center', justifyContent: 'center', marginTop: 8, shadowColor: PRIMARY, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 6 },
  nextBtnText:   { color: '#fff', fontSize: 15, fontWeight: '700' },

  // Success Modal
  modalOverlay:  { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
  modalCard:     { width: '100%', backgroundColor: '#fff', borderRadius: 20, padding: 32, alignItems: 'center', gap: 12 },
  successCircle: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#22C55E', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  successCheck:  { fontSize: 36, color: '#fff', fontWeight: '700', lineHeight: 44 },
  modalTitle:    { fontSize: 20, fontWeight: '700', color: '#111' },
  modalSub:      { fontSize: 13, color: '#9CA3AF', textAlign: 'center', lineHeight: 20 },
  continueBtn:   { width: '100%', height: 46, borderRadius: 8, backgroundColor: PRIMARY, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  continueBtnText:{ color: '#fff', fontSize: 15, fontWeight: '700' },
});