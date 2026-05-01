// src/screens/auth/LoginScreen.tsx
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  KeyboardAvoidingView, Platform, Alert, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { authAPI } from '../../api';
import { useAuthStore } from '../../store/authStore';
import { Input, Button } from '../../components';
import { Colors, Spacing, BorderRadius, Shadow } from '../../theme';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

const DEMO = [
  { role: 'Agent 1', email: 'agent1@example.com', color: Colors.success },
  { role: 'Agent 2', email: 'agent2@example.com', color: Colors.info },
];

export default function LoginScreen() {
  const { login } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }
    setLoading(true);
    try {
      const res = await authAPI.login(email.trim(), password);
      const { user, token } = res.data;
      // Only allow AGENT and USER roles in mobile app
      if (!['AGENT', 'USER', 'ADMIN', 'SUB_ADMIN'].includes(user.role)) {
        Alert.alert('Access Denied', 'Please use the web panel for admin access');
        return;
      }
      await login(user, token);
    } catch (err: any) {
      Alert.alert('Login Failed', typeof err === 'string' ? err : 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (e: string) => { setEmail(e); setPassword('123456'); };

  return (
    <LinearGradient colors={['#0f172a', '#1e3a5f', '#1d4ed8']} style={styles.container}>
      {/* Background circles */}
      <View style={[styles.circle, { width: 300, height: 300, top: -80, right: -80, backgroundColor: 'rgba(255,255,255,0.03)' }]} />
      <View style={[styles.circle, { width: 200, height: 200, bottom: 100, left: -60, backgroundColor: 'rgba(255,255,255,0.05)' }]} />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: Spacing['2xl'] }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          {/* Logo */}
          <View style={styles.logoSection}>
            <View style={styles.logoBox}>
              <Text style={{ fontSize: 32 }}>🏦</Text>
            </View>
            <Text style={styles.appName}>MicroFinance Pro</Text>
            <Text style={styles.tagline}>Loan Management System</Text>
          </View>

          {/* Card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Sign In</Text>
            <Text style={styles.cardSub}>Enter your credentials to continue</Text>

            <Input
              label="Email Address"
              value={email}
              onChangeText={setEmail}
              placeholder="agent@example.com"
              keyboardType="email-address"
              icon={<Ionicons name="mail-outline" size={18} color={Colors.gray400} />}
            />

            <Input
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              secureTextEntry={!showPwd}
              icon={<Ionicons name="lock-closed-outline" size={18} color={Colors.gray400} />}
            />

            <TouchableOpacity onPress={() => setShowPwd(!showPwd)} style={{ marginTop: -8, marginBottom: Spacing.lg, alignSelf: 'flex-end' }}>
              <Text style={{ fontSize: 13, color: Colors.primary, fontWeight: '600' }}>
                {showPwd ? 'Hide' : 'Show'} Password
              </Text>
            </TouchableOpacity>

            <Button title="Sign In" onPress={handleLogin} loading={loading} />

            {/* Demo Credentials */}
            <View style={styles.demoSection}>
              <View style={styles.demoLine} />
              <Text style={styles.demoLabel}>Demo Login</Text>
              <View style={styles.demoLine} />
            </View>

            <View style={{ flexDirection: 'row', gap: 8 }}>
              {DEMO.map(d => (
                <TouchableOpacity key={d.role} onPress={() => fillDemo(d.email)} style={[styles.demoBtn, { borderColor: d.color + '40', backgroundColor: d.color + '10' }]}>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: d.color }}>{d.role}</Text>
                  <Text style={{ fontSize: 10, color: Colors.gray500, marginTop: 2 }}>{d.email}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={{ textAlign: 'center', fontSize: 12, color: Colors.gray400, marginTop: 8 }}>Password: 123456</Text>
          </View>

          <Text style={{ textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: 12, marginTop: Spacing.xl }}>
            MicroFinance Pro v1.0.0
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  circle: { position: 'absolute', borderRadius: 999 },
  logoSection: { alignItems: 'center', marginBottom: Spacing['3xl'] },
  logoBox: { width: 80, height: 80, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.lg, ...Shadow.md },
  appName: { fontSize: 28, fontWeight: '800', color: Colors.white, letterSpacing: 0.5 },
  tagline: { fontSize: 14, color: 'rgba(255,255,255,0.6)', marginTop: 4 },
  card: { backgroundColor: Colors.white, borderRadius: BorderRadius.xl, padding: Spacing['2xl'], ...Shadow.lg },
  cardTitle: { fontSize: 22, fontWeight: '800', color: Colors.gray900, marginBottom: 4 },
  cardSub: { fontSize: 14, color: Colors.gray500, marginBottom: Spacing.xl },
  demoSection: { flexDirection: 'row', alignItems: 'center', marginVertical: Spacing.lg },
  demoLine: { flex: 1, height: 1, backgroundColor: Colors.gray200 },
  demoLabel: { marginHorizontal: 12, fontSize: 12, color: Colors.gray400, fontWeight: '500' },
  demoBtn: { flex: 1, borderWidth: 1, borderRadius: BorderRadius.md, padding: Spacing.sm, alignItems: 'center' },
});
