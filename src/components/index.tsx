// src/components/index.tsx
import React from 'react';
import {
  View, Text, TouchableOpacity, ActivityIndicator,
  StyleSheet, TextInput, ViewStyle, TextStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Spacing, BorderRadius, Shadow, Fonts } from '../theme';

// ─── Button ──────────────────────────────────────────────────────────────────
interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'outline';
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  small?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  title, onPress, variant = 'primary', loading, disabled, icon, style, small
}) => {
  const bgMap = {
    primary: [Colors.primary, Colors.primaryDark] as [string, string],
    secondary: [Colors.gray100, Colors.gray200] as [string, string],
    danger: [Colors.danger, '#dc2626'] as [string, string],
    success: [Colors.success, '#059669'] as [string, string],
    outline: ['transparent', 'transparent'] as [string, string],
  };

  const textMap = {
    primary: Colors.white,
    secondary: Colors.gray700,
    danger: Colors.white,
    success: Colors.white,
    outline: Colors.primary,
  };

  const isOutline = variant === 'outline';

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[{ opacity: disabled || loading ? 0.6 : 1 }, style]}
    >
      <LinearGradient
        colors={bgMap[variant]}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
        style={[
          styles.btn,
          small && styles.btnSm,
          isOutline && { borderWidth: 1.5, borderColor: Colors.primary },
          ...Shadow.sm ? [Shadow.sm] : [],
        ]}
      >
        {loading
          ? <ActivityIndicator color={textMap[variant]} size="small" />
          : <>
              {icon && <View style={{ marginRight: 8 }}>{icon}</View>}
              <Text style={[styles.btnText, { color: textMap[variant] }, small && styles.btnTextSm]}>{title}</Text>
            </>
        }
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, paddingHorizontal: 20, borderRadius: BorderRadius.md },
  btnSm: { paddingVertical: 8, paddingHorizontal: 14 },
  btnText: { fontSize: 15, fontWeight: '600', letterSpacing: 0.3 },
  btnTextSm: { fontSize: 13 },
});

// ─── Card ────────────────────────────────────────────────────────────────────
export const Card: React.FC<{ children: React.ReactNode; style?: ViewStyle }> = ({ children, style }) => (
  <View style={[{ backgroundColor: Colors.white, borderRadius: BorderRadius.lg, padding: Spacing.lg, ...Shadow.sm, marginBottom: Spacing.md }, style]}>
    {children}
  </View>
);

// ─── StatCard ────────────────────────────────────────────────────────────────
export const StatCard: React.FC<{
  label: string; value: string | number; icon: React.ReactNode;
  color: string; bg: string; style?: ViewStyle;
}> = ({ label, value, icon, color, bg, style }) => (
  <Card style={[{ flex: 1 }, style]}>
    <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
      {icon}
    </View>
    <Text style={{ fontSize: 13, color: Colors.gray500, marginBottom: 2 }}>{label}</Text>
    <Text style={{ fontSize: 22, fontWeight: '700', color: Colors.gray900 }}>{value}</Text>
  </Card>
);

// ─── Input ───────────────────────────────────────────────────────────────────
interface InputProps {
  label?: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: any;
  icon?: React.ReactNode;
  error?: string;
  multiline?: boolean;
  editable?: boolean;
  style?: ViewStyle;
}

export const Input: React.FC<InputProps> = ({
  label, value, onChangeText, placeholder, secureTextEntry, keyboardType, icon, error, multiline, editable = true, style
}) => (
  <View style={[{ marginBottom: Spacing.md }, style]}>
    {label && <Text style={{ fontSize: 13, fontWeight: '600', color: Colors.gray600, marginBottom: 6 }}>{label}</Text>}
    <View style={{
      flexDirection: 'row', alignItems: multiline ? 'flex-start' : 'center',
      backgroundColor: Colors.gray50, borderWidth: 1.5,
      borderColor: error ? Colors.danger : Colors.gray200,
      borderRadius: BorderRadius.md, paddingHorizontal: 14,
      paddingVertical: multiline ? 12 : 0, minHeight: multiline ? 90 : 52,
    }}>
      {icon && <View style={{ marginRight: 10, marginTop: multiline ? 2 : 0 }}>{icon}</View>}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.gray400}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        multiline={multiline}
        editable={editable}
        style={{ flex: 1, fontSize: 15, color: Colors.gray800, height: multiline ? 80 : 52, textAlignVertical: multiline ? 'top' : 'center' }}
      />
    </View>
    {error && <Text style={{ fontSize: 12, color: Colors.danger, marginTop: 4 }}>{error}</Text>}
  </View>
);

// ─── Badge ───────────────────────────────────────────────────────────────────
const badgeMap: Record<string, { bg: string; text: string }> = {
  ACTIVE: { bg: Colors.successBg, text: Colors.success },
  CLOSED: { bg: Colors.gray100, text: Colors.gray500 },
  OVERDUE: { bg: Colors.dangerBg, text: Colors.danger },
  PENDING: { bg: Colors.warningBg, text: Colors.warning },
  PAID: { bg: '#dbeafe', text: Colors.primary },
  PARTIAL: { bg: Colors.warningBg, text: Colors.warning },
  SIMPLE: { bg: '#dbeafe', text: Colors.primary },
  MONTHLY_INTEREST: { bg: '#ede9fe', text: '#7c3aed' },
  RECURRING: { bg: Colors.warningBg, text: Colors.warning },
  AGENT: { bg: Colors.primaryBg, text: Colors.primary },
  ADMIN: { bg: '#fce7f3', text: '#be185d' },
  SUB_ADMIN: { bg: '#f3e8ff', text: '#7e22ce' },
};

export const Badge: React.FC<{ status: string; small?: boolean }> = ({ status, small }) => {
  const colors = badgeMap[status] || { bg: Colors.gray100, text: Colors.gray600 };
  const label = status.replace('_', ' ');
  return (
    <View style={{ backgroundColor: colors.bg, paddingHorizontal: small ? 8 : 10, paddingVertical: small ? 2 : 4, borderRadius: 20 }}>
      <Text style={{ fontSize: small ? 10 : 12, fontWeight: '600', color: colors.text }}>{label}</Text>
    </View>
  );
};

// ─── SectionHeader ───────────────────────────────────────────────────────────
export const SectionHeader: React.FC<{ title: string; action?: React.ReactNode }> = ({ title, action }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md, marginTop: Spacing.sm }}>
    <Text style={{ fontSize: 17, fontWeight: '700', color: Colors.gray800 }}>{title}</Text>
    {action}
  </View>
);

// ─── Empty ───────────────────────────────────────────────────────────────────
export const EmptyState: React.FC<{ icon: string; message: string; sub?: string }> = ({ icon, message, sub }) => (
  <View style={{ alignItems: 'center', paddingVertical: 48 }}>
    <Text style={{ fontSize: 48, marginBottom: 12 }}>{icon}</Text>
    <Text style={{ fontSize: 16, fontWeight: '600', color: Colors.gray600, marginBottom: 4 }}>{message}</Text>
    {sub && <Text style={{ fontSize: 14, color: Colors.gray400, textAlign: 'center' }}>{sub}</Text>}
  </View>
);

// ─── Loading ─────────────────────────────────────────────────────────────────
export const Loading: React.FC<{ fullScreen?: boolean }> = ({ fullScreen }) => (
  <View style={{ flex: fullScreen ? 1 : 0, alignItems: 'center', justifyContent: 'center', paddingVertical: fullScreen ? 0 : 48 }}>
    <ActivityIndicator size="large" color={Colors.primary} />
  </View>
);

// ─── InfoRow ─────────────────────────────────────────────────────────────────
export const InfoRow: React.FC<{ label: string; value?: string | null; mono?: boolean }> = ({ label, value, mono }) => {
  if (!value) return null;
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.gray100 }}>
      <Text style={{ fontSize: 13, color: Colors.gray500, flex: 1 }}>{label}</Text>
      <Text style={{ fontSize: 13, fontWeight: '600', color: Colors.gray800, flex: 1.5, textAlign: 'right', fontFamily: mono ? 'monospace' : undefined }}>{value}</Text>
    </View>
  );
};

// ─── Currency ────────────────────────────────────────────────────────────────
export const Currency: React.FC<{ amount: number; size?: number; color?: string; bold?: boolean }> = ({ amount, size = 15, color = Colors.gray800, bold = true }) => (
  <Text style={{ fontSize: size, fontWeight: bold ? '700' : '400', color, fontVariant: ['tabular-nums'] }}>
    ₹{amount.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
  </Text>
);

// ─── Header ──────────────────────────────────────────────────────────────────
export const ScreenHeader: React.FC<{
  title: string; subtitle?: string; onBack?: () => void; rightAction?: React.ReactNode;
}> = ({ title, subtitle, onBack, rightAction }) => (
  <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={{ paddingTop: 52, paddingBottom: 18, paddingHorizontal: 20 }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      {onBack ? (
        <TouchableOpacity onPress={onBack} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: Colors.white, fontSize: 18, fontWeight: '600' }}>‹</Text>
        </TouchableOpacity>
      ) : <View style={{ width: 36 }} />}
      <View style={{ flex: 1, alignItems: 'center', marginHorizontal: 8 }}>
        <Text style={{ fontSize: 18, fontWeight: '700', color: Colors.white }}>{title}</Text>
        {subtitle && <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 2 }}>{subtitle}</Text>}
      </View>
      <View style={{ width: 36 }}>{rightAction}</View>
    </View>
  </LinearGradient>
);
