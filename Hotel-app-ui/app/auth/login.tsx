// app/auth/login.tsx
import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  StatusBar, Animated, KeyboardAvoidingView, Platform,
  ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { Colors, FontSize } from '../../constants/theme';
import { authAPI, storeTokens } from '../../services/appClient';

const PRIMARY = Colors.primary;

interface FieldProps {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (t: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address';
  autoCapitalize?: 'none' | 'sentences';
  showToggle?: boolean;
  onToggle?: () => void;
  showingPassword?: boolean;
}

function Field({ label, placeholder, value, onChangeText, secureTextEntry = false, keyboardType = 'default', autoCapitalize = 'none', showToggle = false, onToggle, showingPassword }: FieldProps) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={fieldStyles.wrap}>
      <Text style={fieldStyles.label}>{label}</Text>
      <View style={[fieldStyles.inputRow, focused && fieldStyles.inputRowFocused]}>
        <TextInput
          style={fieldStyles.input}
          placeholder={placeholder}
          placeholderTextColor="rgba(100,100,120,0.6)"
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          selectionColor={PRIMARY}
        />
        {showToggle && (
          <TouchableOpacity onPress={onToggle} style={fieldStyles.toggle}>
            <Text style={fieldStyles.toggleText}>{showingPassword ? '🙈' : '👁️'}</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const fieldStyles = StyleSheet.create({
  wrap:            { gap: 7 },
  label:           { fontSize: FontSize.sm, fontWeight: '600', color: '#333', letterSpacing: 0.2 },
  inputRow:        { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F5F6F8', borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 10, paddingHorizontal: 14, height: 52 },
  inputRowFocused: { borderColor: PRIMARY, backgroundColor: '#fff' },
  input:           { flex: 1, fontSize: FontSize.base, color: '#111' },
  toggle:          { paddingLeft: 8 },
  toggleText:      { fontSize: 17 },
});

export default function LoginScreen() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading]   = useState(false);
  const btnScale = useRef(new Animated.Value(1)).current;

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Missing Fields', 'Please enter your email and password.');
      return;
    }
    Animated.sequence([
      Animated.timing(btnScale, { toValue: 0.97, duration: 80, useNativeDriver: true }),
      Animated.timing(btnScale, { toValue: 1,    duration: 80, useNativeDriver: true }),
    ]).start();

    setLoading(true);
    try {
      const res = await authAPI.login(email, password, rememberMe);
      await storeTokens(res.accessToken, res.refreshToken);
      router.replace('/(tabs)');
    } catch (err: any) {
      if (err.message === 'Email not verified') {
        Alert.alert('Verify Email', 'Please verify your email first.', [
          { text: 'OK', onPress: () => router.push('/auth/verify-otp') }
        ]);
      } else if (err.message === 'Invalid credentials') {
        Alert.alert('Login Failed', 'Wrong email or password.');
      } else {
        Alert.alert('Error', err.message || 'Something went wrong.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoBadge}>
            <Text style={styles.logoLetter}>𝒢</Text>
          </View>
          <Text style={styles.appName}>Grand Hotel</Text>
          <Text style={styles.headerTitle}>Sign In to Your Account</Text>
          <Text style={styles.headerSub}>Welcome back! Please enter your details.</Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <Field label="Email Address" placeholder="hello@example.com" value={email} onChangeText={setEmail} keyboardType="email-address" />
          <Field label="Password" placeholder="Enter your password" value={password} onChangeText={setPassword} secureTextEntry={!showPass} showToggle onToggle={() => setShowPass(!showPass)} showingPassword={showPass} />

          {/* Remember me + Forgot */}
          <View style={styles.row}>
            <TouchableOpacity style={styles.rememberRow} onPress={() => setRememberMe(!rememberMe)}>
              <View style={[styles.checkbox, rememberMe && styles.checkboxOn]}>
                {rememberMe && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.rememberText}>Remember me</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/auth/forgot-password')}>
              <Text style={styles.forgotText}>Forgot Password?</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Animated.View style={{ transform: [{ scale: btnScale }] }}>
            <TouchableOpacity style={[styles.loginBtn, loading && { opacity: 0.7 }]} onPress={handleLogin} activeOpacity={0.88} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.loginBtnText}>Sign In</Text>}
            </TouchableOpacity>
          </Animated.View>

          <View style={styles.dividerRow}>
            <View style={styles.divLine} />
            <Text style={styles.divText}>or continue with</Text>
            <View style={styles.divLine} />
          </View>

          <TouchableOpacity style={styles.googleBtn} activeOpacity={0.8} onPress={() => Alert.alert('Google', 'Add Google OAuth here.')}>
            <View style={styles.gIconWrap}><Text style={styles.gIcon}>G</Text></View>
            <Text style={styles.googleBtnText}>Continue with Google</Text>
          </TouchableOpacity>

          <View style={styles.signupRow}>
            <Text style={styles.signupText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => router.push('/auth/register')}>
              <Text style={styles.signupLink}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: '#fff' },
  scroll:        { flexGrow: 1, paddingHorizontal: 28, paddingBottom: 40, gap: 32 },
  header:        { alignItems: 'center', paddingTop: 60, gap: 8 },
  logoBadge:     { width: 68, height: 68, borderRadius: 34, backgroundColor: Colors.splashBg, alignItems: 'center', justifyContent: 'center', marginBottom: 8, shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 8 },
  logoLetter:    { fontSize: 38, color: '#fff', fontStyle: 'italic', fontWeight: '300', lineHeight: 46, marginTop: 4 },
  appName:       { fontSize: FontSize.lg, fontWeight: '700', color: Colors.splashBg, letterSpacing: 0.3 },
  headerTitle:   { fontSize: FontSize.xl, fontWeight: '700', color: '#111', marginTop: 8, letterSpacing: -0.3 },
  headerSub:     { fontSize: FontSize.base, color: '#888' },
  form:          { gap: 18 },
  footer:        { gap: 18 },
  row:           { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rememberRow:   { flexDirection: 'row', alignItems: 'center', gap: 8 },
  checkbox:      { width: 18, height: 18, borderRadius: 4, borderWidth: 1.5, borderColor: '#D1D5DB', alignItems: 'center', justifyContent: 'center' },
  checkboxOn:    { backgroundColor: PRIMARY, borderColor: PRIMARY },
  checkmark:     { color: '#fff', fontSize: 11, fontWeight: '700' },
  rememberText:  { fontSize: FontSize.sm, color: '#555' },
  forgotText:    { fontSize: FontSize.sm, color: PRIMARY, fontWeight: '600' },
  loginBtn:      { width: '100%', paddingVertical: 16, borderRadius: 8, backgroundColor: PRIMARY, alignItems: 'center', shadowColor: PRIMARY, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.35, shadowRadius: 12, elevation: 8 },
  loginBtnText:  { fontSize: FontSize.md, fontWeight: '700', color: '#fff', letterSpacing: 0.3 },
  dividerRow:    { flexDirection: 'row', alignItems: 'center', gap: 10 },
  divLine:       { flex: 1, height: 1, backgroundColor: '#E5E7EB' },
  divText:       { fontSize: FontSize.xs, color: '#999', fontWeight: '500' },
  googleBtn:     { width: '100%', paddingVertical: 14, borderRadius: 8, borderWidth: 1.5, borderColor: '#E5E7EB', backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  gIconWrap:     { width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd', alignItems: 'center', justifyContent: 'center' },
  gIcon:         { fontSize: 12, fontWeight: '800', color: '#4285F4' },
  googleBtnText: { fontSize: FontSize.base, color: '#333', fontWeight: '500' },
  signupRow:     { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  signupText:    { fontSize: FontSize.sm, color: '#888' },
  signupLink:    { fontSize: FontSize.sm, color: PRIMARY, fontWeight: '700' },
});