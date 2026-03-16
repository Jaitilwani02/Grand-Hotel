// app/auth/verify-otp.tsx
import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  StatusBar, Alert, ActivityIndicator,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Colors, FontSize } from '../../constants/theme';
import { authAPI } from '../../services/appClient';

const PRIMARY = Colors.primary;

export default function VerifyOTPScreen() {
  const { userId, email } = useLocalSearchParams<{ userId: string; email: string }>();

  // ✅ 6 digits
  const [otp, setOtp]             = useState(['', '', '', '', '', '']);
  const [loading, setLoading]     = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [showTerms, setShowTerms] = useState(false);
  const inputs = useRef<(TextInput | null)[]>([]);

  useEffect(() => {
    if (countdown === 0) return;
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const handleChange = (val: string, index: number) => {
    if (!/^\d*$/.test(val)) return;
    const newOtp = [...otp];
    newOtp[index] = val;
    setOtp(newOtp);
    // ✅ auto-advance up to index 5
    if (val && index < 5) inputs.current[index + 1]?.focus();
    // ✅ auto-submit on last box
    if (val && index === 5) {
      const code = newOtp.join('');
      if (code.length === 6) handleVerify(code);
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (code?: string) => {
    const finalCode = code || otp.join('');
    // ✅ 6 digit check
    if (finalCode.length < 6) {
      Alert.alert('Incomplete', 'Please enter the full 6-digit code.');
      return;
    }
    setLoading(true);
    try {
      await authAPI.verifyOTP(userId, finalCode);
      setShowTerms(true);
    } catch (err: any) {
      Alert.alert('Invalid OTP', err.message || 'Wrong or expired code.');
      // ✅ reset 6 boxes
      setOtp(['', '', '', '', '', '']);
      inputs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    setResending(true);
    try {
      await authAPI.resendOTP(userId);
      setCountdown(60);
      // ✅ reset 6 boxes
      setOtp(['', '', '', '', '', '']);
      inputs.current[0]?.focus();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to resend.');
    } finally {
      setResending(false);
    }
  };

  // ── Terms Popup ───────────────────────────────────────────────────────────
  if (showTerms) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.overlay} />
        <View style={styles.popupWrap}>
          <View style={styles.popup}>
            <Text style={styles.popupTitle}>Enter OTP</Text>
            {/* ✅ updated to 6 digit */}
            <Text style={styles.popupSub}>
              We have just sent you a 6 digit code via your email{'\n'}
              <Text style={styles.popupEmail}>{email}</Text>
            </Text>
            <View style={styles.otpRowPopup}>
              {otp.map((d, i) => (
                // ✅ last active box is index 5
                <View key={i} style={[styles.otpBoxPopup, i === 5 && styles.otpBoxPopupActive]}>
                  <Text style={styles.otpBoxText}>{d}</Text>
                </View>
              ))}
            </View>
            <Text style={styles.popupTerms}>
              I agree to the <Text style={styles.popupLink}>Terms of Service</Text> and{' '}
              <Text style={styles.popupLink}>Conditions</Text> of this app including collecting,
              storing and offers for the information provided to us.
            </Text>
            <View style={styles.popupBtns}>
              <TouchableOpacity
                style={styles.popupBtnOutline}
                onPress={() => { setShowTerms(false); router.replace('/auth/login'); }}
              >
                <Text style={styles.popupBtnOutlineText}>Register</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.popupBtnFill}
                onPress={() => router.replace('/auth/login')}
              >
                <Text style={styles.popupBtnFillText}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    );
  }

  // ── Main OTP Screen ───────────────────────────────────────────────────────
  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <TouchableOpacity style={styles.back} onPress={() => router.back()}>
        <Text style={styles.backArrow}>←</Text>
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={styles.title}>Enter OTP</Text>
        {/* ✅ updated to 6 digit */}
        <Text style={styles.subtitle}>
          We have just sent you a 6 digit code via your email{'\n'}
          <Text style={styles.emailText}>{email}</Text>
        </Text>

        <View style={styles.otpRow}>
          {otp.map((digit, i) => (
            <TextInput
              key={i}
              ref={ref => { inputs.current[i] = ref; }}
              style={[styles.otpBox, digit ? styles.otpBoxFilled : null]}
              value={digit}
              onChangeText={val => handleChange(val, i)}
              onKeyPress={e => handleKeyPress(e, i)}
              keyboardType="number-pad"
              maxLength={1}
              selectTextOnFocus
            />
          ))}
        </View>

        <TouchableOpacity
          style={[styles.primaryBtn, loading && { opacity: 0.75 }]}
          onPress={() => handleVerify()}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryBtnText}>Continue</Text>}
        </TouchableOpacity>

        <View style={styles.resendRow}>
          <Text style={styles.resendLabel}>Didn't receive code? </Text>
          <TouchableOpacity onPress={handleResend} disabled={countdown > 0 || resending}>
            {resending
              ? <ActivityIndicator size="small" color={PRIMARY} />
              : <Text style={[styles.resendLink, countdown > 0 && styles.resendDisabled]}>
                  {countdown > 0 ? `Resend Code (${countdown}s)` : 'Resend Code'}
                </Text>
            }
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:           { flex: 1, backgroundColor: '#fff' },
  back:                { paddingTop: 56, paddingHorizontal: 24, paddingBottom: 8 },
  backArrow:           { fontSize: 22, color: '#111' },
  content:             { flex: 1, paddingHorizontal: 24, paddingTop: 20, alignItems: 'center' },
  title:               { fontSize: 26, fontWeight: '700', color: '#111', marginBottom: 12, letterSpacing: -0.5 },
  subtitle:            { fontSize: 13, color: '#9CA3AF', textAlign: 'center', lineHeight: 20, marginBottom: 36 },
  emailText:           { color: '#374151', fontWeight: '600' },
  otpRow:              { flexDirection: 'row', gap: 10, marginBottom: 32 },
  // ✅ smaller boxes to fit 6 on screen comfortably
  otpBox:              { width: 46, height: 52, borderRadius: 10, borderWidth: 1.5, borderColor: '#E5E7EB', backgroundColor: '#F9FAFB', textAlign: 'center', fontSize: 22, fontWeight: '700', color: '#111' },
  otpBoxFilled:        { borderColor: PRIMARY, backgroundColor: '#EEF2FF' },
  primaryBtn:          { width: '100%', height: 50, borderRadius: 8, backgroundColor: PRIMARY, alignItems: 'center', justifyContent: 'center', marginBottom: 20, shadowColor: PRIMARY, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 6 },
  primaryBtnText:      { color: '#fff', fontSize: 15, fontWeight: '700' },
  resendRow:           { flexDirection: 'row', alignItems: 'center' },
  resendLabel:         { fontSize: 13, color: '#9CA3AF' },
  resendLink:          { fontSize: 13, color: PRIMARY, fontWeight: '700' },
  resendDisabled:      { color: '#C0C4CC' },
  // Popup
  overlay:             { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.35)' },
  popupWrap:           { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 },
  popup:               { width: '100%', backgroundColor: '#fff', borderRadius: 16, padding: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 20, elevation: 10 },
  popupTitle:          { fontSize: 20, fontWeight: '700', color: '#111', marginBottom: 8 },
  popupSub:            { fontSize: 13, color: '#9CA3AF', lineHeight: 20, marginBottom: 20 },
  popupEmail:          { color: '#374151', fontWeight: '600' },
  otpRowPopup:         { flexDirection: 'row', gap: 6, marginBottom: 20 },
  // ✅ smaller popup boxes for 6 digits
  otpBoxPopup:         { width: 40, height: 44, borderRadius: 8, borderWidth: 1.5, borderColor: '#E5E7EB', alignItems: 'center', justifyContent: 'center', backgroundColor: '#F9FAFB' },
  otpBoxPopupActive:   { borderColor: PRIMARY, backgroundColor: '#EEF2FF' },
  otpBoxText:          { fontSize: 18, fontWeight: '700', color: '#111' },
  popupTerms:          { fontSize: 12, color: '#9CA3AF', lineHeight: 18, marginBottom: 20 },
  popupLink:           { color: PRIMARY, fontWeight: '600' },
  popupBtns:           { flexDirection: 'row', gap: 12 },
  popupBtnOutline:     { flex: 1, height: 44, borderRadius: 8, borderWidth: 1.5, borderColor: PRIMARY, alignItems: 'center', justifyContent: 'center' },
  popupBtnOutlineText: { color: PRIMARY, fontWeight: '600', fontSize: 14 },
  popupBtnFill:        { flex: 1, height: 44, borderRadius: 8, backgroundColor: PRIMARY, alignItems: 'center', justifyContent: 'center' },
  popupBtnFillText:    { color: '#fff', fontWeight: '600', fontSize: 14 },
});