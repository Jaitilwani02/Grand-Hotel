// app/auth/register.tsx
import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  StatusBar, KeyboardAvoidingView, Platform, ScrollView,
  Alert, ActivityIndicator, Animated,
} from 'react-native';
import { router } from 'expo-router';
import { Colors, FontSize } from '../../constants/theme';
import { authAPI } from '../../services/appClient';

const PRIMARY = Colors.primary;

export default function RegisterScreen() {
  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [nameFocused, setNameFocused]     = useState(false);
  const [emailFocused, setEmailFocused]   = useState(false);
  const [passFocused, setPassFocused]     = useState(false);
  const btnScale = useRef(new Animated.Value(1)).current;

  const handleRegister = async () => {
    if (!name || !email || !password) {
      Alert.alert('Missing Fields', 'Please fill in all fields.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Weak Password', 'Password must be at least 6 characters.');
      return;
    }
    Animated.sequence([
      Animated.timing(btnScale, { toValue: 0.97, duration: 80, useNativeDriver: true }),
      Animated.timing(btnScale, { toValue: 1,    duration: 80, useNativeDriver: true }),
    ]).start();

    setLoading(true);
    try {
      const res = await authAPI.register(name, email, password);
      router.push({ pathname: '/auth/verify-otp', params: { userId: res.userId, email } });
    } catch (err: any) {
      if (err.message?.includes('already registered')) {
        Alert.alert('Email Taken', 'An account with this email already exists.', [
          { text: 'Login instead', onPress: () => router.replace('/auth/login') },
          { text: 'OK' },
        ]);
      } else {
        Alert.alert('Error', err.message || 'Registration failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

        {/* Back */}
        <TouchableOpacity style={styles.back} onPress={() => router.back()}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>

        {/* Title */}
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>Lorem ipsum dolor sit amet, consectetur</Text>

        {/* Fields */}
        <View style={styles.form}>
          <View style={styles.fieldWrap}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={[styles.input, nameFocused && styles.inputFocused]}
              placeholder="Enter your name"
              placeholderTextColor="#C0C4CC"
              value={name} onChangeText={setName}
              autoCapitalize="words"
              onFocus={() => setNameFocused(true)}
              onBlur={() => setNameFocused(false)}
            />
          </View>
          <View style={styles.fieldWrap}>
            <Text style={styles.label}>E-mail</Text>
            <TextInput
              style={[styles.input, emailFocused && styles.inputFocused]}
              placeholder="Enter your email"
              placeholderTextColor="#C0C4CC"
              value={email} onChangeText={setEmail}
              keyboardType="email-address" autoCapitalize="none"
              onFocus={() => setEmailFocused(true)}
              onBlur={() => setEmailFocused(false)}
            />
          </View>
          <View style={styles.fieldWrap}>
            <Text style={styles.label}>Password</Text>
            <View style={[styles.passwordRow, passFocused && styles.inputFocused]}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Enter your password"
                placeholderTextColor="#C0C4CC"
                value={password} onChangeText={setPassword}
                secureTextEntry={!showPass} autoCapitalize="none"
                onFocus={() => setPassFocused(true)}
                onBlur={() => setPassFocused(false)}
              />
              <TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.eyeBtn}>
                <Text style={styles.eyeIcon}>{showPass ? '👁️' : '🙈'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Button */}
        <Animated.View style={{ transform: [{ scale: btnScale }] }}>
          <TouchableOpacity style={[styles.primaryBtn, loading && { opacity: 0.75 }]} onPress={handleRegister} disabled={loading} activeOpacity={0.85}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryBtnText}>Create An Account</Text>}
          </TouchableOpacity>
        </Animated.View>

        {/* Divider */}
        <View style={styles.dividerRow}>
          <View style={styles.divLine} />
          <Text style={styles.divText}>Or Sign In with</Text>
          <View style={styles.divLine} />
        </View>

        {/* OAuth */}
        <View style={styles.oauthRow}>
          <TouchableOpacity style={styles.oauthBtn} onPress={() => Alert.alert('Google', 'Set up Google OAuth.')}>
            <Text style={[styles.oauthIcon, { color: '#4285F4' }]}>G</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.oauthBtn} onPress={() => Alert.alert('Apple', 'Set up Apple Sign-In.')}>
            <Text style={styles.oauthIcon}>🍎</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.oauthBtn} onPress={() => Alert.alert('Facebook', 'Set up Facebook OAuth.')}>
            <Text style={[styles.oauthIcon, { color: '#1877F2', fontWeight: '800' }]}>f</Text>
          </TouchableOpacity>
        </View>

        {/* Terms */}
        <Text style={styles.terms}>
          By signing up you agree to our <Text style={styles.termsLink}>Terms</Text>
          {'\n'}and <Text style={styles.termsLink}>Conditions of Use</Text>
        </Text>

        {/* Sign in link */}
        <View style={styles.signinRow}>
          <Text style={styles.signinText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => router.replace('/auth/login')}>
            <Text style={styles.signinLink}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: '#fff' },
  scroll:         { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 40 },
  back:           { paddingTop: 56, paddingBottom: 16 },
  backArrow:      { fontSize: 22, color: '#111' },
  title:          { fontSize: 26, fontWeight: '700', color: '#111', letterSpacing: -0.5, marginBottom: 6 },
  subtitle:       { fontSize: 13, color: '#9CA3AF', marginBottom: 28 },
  form:           { gap: 16, marginBottom: 24 },
  fieldWrap:      { gap: 6 },
  label:          { fontSize: 13, fontWeight: '600', color: '#374151' },
  input:          { height: 48, borderRadius: 8, borderWidth: 1, borderColor: '#E5E7EB', paddingHorizontal: 14, fontSize: 14, color: '#111', backgroundColor: '#FAFAFA' },
  inputFocused:   { borderColor: PRIMARY, backgroundColor: '#fff' },
  passwordRow:    { flexDirection: 'row', alignItems: 'center', height: 48, borderRadius: 8, borderWidth: 1, borderColor: '#E5E7EB', paddingHorizontal: 14, backgroundColor: '#FAFAFA' },
  passwordInput:  { flex: 1, fontSize: 14, color: '#111' },
  eyeBtn:         { paddingLeft: 8 },
  eyeIcon:        { fontSize: 16 },
  primaryBtn:     { height: 50, borderRadius: 8, backgroundColor: PRIMARY, alignItems: 'center', justifyContent: 'center', marginBottom: 24, shadowColor: PRIMARY, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 6 },
  primaryBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  dividerRow:     { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 },
  divLine:        { flex: 1, height: 1, backgroundColor: '#E5E7EB' },
  divText:        { fontSize: 12, color: '#9CA3AF' },
  oauthRow:       { flexDirection: 'row', justifyContent: 'center', gap: 16, marginBottom: 24 },
  oauthBtn:       { width: 56, height: 56, borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  oauthIcon:      { fontSize: 18, fontWeight: '700', color: '#374151' },
  terms:          { textAlign: 'center', fontSize: 12, color: '#9CA3AF', lineHeight: 20, marginBottom: 20 },
  termsLink:      { color: PRIMARY, fontWeight: '600' },
  signinRow:      { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  signinText:     { fontSize: FontSize.sm, color: '#888' },
  signinLink:     { fontSize: FontSize.sm, color: PRIMARY, fontWeight: '700' },
});