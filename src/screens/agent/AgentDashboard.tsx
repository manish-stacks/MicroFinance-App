// src/screens/agent/AgentDashboard.tsx
import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, RefreshControl, TouchableOpacity, StyleSheet, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { dashboardAPI } from '../../api';
import { useAuthStore } from '../../store/authStore';
import { Card, StatCard, Badge, Currency, Loading, EmptyState } from '../../components';
import { Colors, Spacing, BorderRadius, Shadow } from '../../theme';
import { format } from 'date-fns';

const { width } = Dimensions.get('window');

export default function AgentDashboard({ navigation }: any) {
  const { user } = useAuthStore();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await dashboardAPI.get();
      setData(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, []);

  const onRefresh = () => { setRefreshing(true); load(); };

  if (loading) return <Loading fullScreen />;

  const s = data?.stats || {};
  const today = format(new Date(), 'EEE, dd MMM yyyy');

  return (
    <View style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      {/* Header */}
      <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>Good {new Date().getHours() < 12 ? 'Morning' : 'Afternoon'} 👋</Text>
            <Text style={styles.userName}>{user?.name}</Text>
            <Text style={styles.date}>{today}</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('Profile')} style={styles.avatarBtn}>
            <Text style={styles.avatarText}>{user?.name?.charAt(0)}</Text>
          </TouchableOpacity>
        </View>

        {/* Today stats inline */}
        <View style={styles.headerStats}>
          <View style={styles.headerStat}>
            <Text style={styles.headerStatVal}>₹{(s.todayCollection || 0).toLocaleString('en-IN')}</Text>
            <Text style={styles.headerStatLabel}>Today</Text>
          </View>
          <View style={styles.headerDivider} />
          <View style={styles.headerStat}>
            <Text style={styles.headerStatVal}>₹{(s.monthCollection || 0).toLocaleString('en-IN')}</Text>
            <Text style={styles.headerStatLabel}>This Month</Text>
          </View>
          <View style={styles.headerDivider} />
          <View style={styles.headerStat}>
            <Text style={[styles.headerStatVal, { color: s.overdueInst > 0 ? '#fca5a5' : '#86efac' }]}>{s.overdueInst || 0}</Text>
            <Text style={styles.headerStatLabel}>Overdue</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: Spacing.lg, paddingBottom: 100 }}>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={{ flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.xl }}>
          {[
            { icon: '💰', label: 'Collect\nPayment', screen: 'CollectPayment', color: Colors.success },
            { icon: '📋', label: 'Collection\nSheet', screen: 'CollectionSheet', color: Colors.primary },
            { icon: '👥', label: 'My\nParties', screen: 'AgentParties', color: Colors.info },
            { icon: '🏦', label: 'My\nLoans', screen: 'AgentLoans', color: Colors.warning },
          ].map(a => (
            <TouchableOpacity key={a.label} onPress={() => navigation.navigate(a.screen)} style={[styles.quickAction, { backgroundColor: a.color + '15', borderColor: a.color + '30' }]}>
              <Text style={{ fontSize: 26 }}>{a.icon}</Text>
              <Text style={{ fontSize: 11, fontWeight: '600', color: a.color, textAlign: 'center', marginTop: 6, lineHeight: 14 }}>{a.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Stats */}
        <Text style={styles.sectionTitle}>My Stats</Text>
        <View style={{ flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.xl }}>
          <StatCard label="My Parties" value={s.totalParties || 0}
            icon={<Ionicons name="people" size={20} color={Colors.primary} />}
            color={Colors.primary} bg={Colors.primaryBg} />
          <StatCard label="Active Loans" value={s.activeLoans || 0}
            icon={<Ionicons name="document-text" size={20} color={Colors.success} />}
            color={Colors.success} bg={Colors.successBg} />
        </View>

        {/* Today's Collection List */}
        <Text style={styles.sectionTitle}>Today's Due ({data?.todayDues?.length || 0})</Text>
        {!data?.todayDues?.length ? (
          <Card><EmptyState icon="✅" message="All clear!" sub="No EMIs due today" /></Card>
        ) : (
          data.todayDues.slice(0, 8).map((inst: any) => {
            const daysOv = inst.status === 'OVERDUE'
              ? Math.floor((Date.now() - new Date(inst.dueDate).getTime()) / 86400000) : 0;
            return (
              <TouchableOpacity key={inst.id} onPress={() => navigation.navigate('CollectPayment', { inst, loanId: inst.loan?.id })} activeOpacity={0.8}>
                <Card style={{ marginBottom: Spacing.sm }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.gray800 }}>{inst.loan?.party?.name}</Text>
                      <Text style={{ fontSize: 12, color: Colors.gray500, marginTop: 2 }}>{inst.loan?.party?.mobile1}</Text>
                      {daysOv > 0 && <Text style={{ fontSize: 11, color: Colors.danger, marginTop: 2, fontWeight: '600' }}>⚠️ {daysOv} days overdue</Text>}
                    </View>
                    <View style={{ alignItems: 'flex-end', gap: 4 }}>
                      <Currency amount={Number(inst.amount)} size={17} color={Colors.gray900} />
                      <Badge status={inst.status} small />
                      <View style={{ backgroundColor: Colors.success, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, marginTop: 4 }}>
                        <Text style={{ color: Colors.white, fontSize: 12, fontWeight: '600' }}>Collect →</Text>
                      </View>
                    </View>
                  </View>
                </Card>
              </TouchableOpacity>
            );
          })
        )}
        {data?.todayDues?.length > 8 && (
          <TouchableOpacity onPress={() => navigation.navigate('CollectionSheet')} style={{ padding: 12, alignItems: 'center' }}>
            <Text style={{ color: Colors.primary, fontWeight: '600' }}>View all {data.todayDues.length} dues →</Text>
          </TouchableOpacity>
        )}

        {/* Overdue */}
        {data?.overdueLst?.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { marginTop: Spacing.md }]}>Overdue EMIs ({data.overdueLst.length})</Text>
            {data.overdueLst.slice(0, 5).map((inst: any) => {
              const days = Math.floor((Date.now() - new Date(inst.dueDate).getTime()) / 86400000);
              return (
                <Card key={inst.id} style={{ borderLeftWidth: 4, borderLeftColor: Colors.danger, marginBottom: Spacing.sm }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <View>
                      <Text style={{ fontWeight: '700', color: Colors.gray800 }}>{inst.loan?.party?.name}</Text>
                      <Text style={{ fontSize: 12, color: Colors.gray500 }}>{inst.loan?.loanNumber}</Text>
                      <Text style={{ fontSize: 12, color: Colors.danger, marginTop: 2 }}>{days} days overdue</Text>
                    </View>
                    <Currency amount={Number(inst.amount)} color={Colors.danger} />
                  </View>
                </Card>
              );
            })}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: 56, paddingBottom: 24, paddingHorizontal: Spacing.xl },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.xl },
  greeting: { fontSize: 14, color: 'rgba(255,255,255,0.7)' },
  userName: { fontSize: 22, fontWeight: '800', color: Colors.white, marginTop: 2 },
  date: { fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 2 },
  avatarBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 18, fontWeight: '800', color: Colors.white },
  headerStats: { flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: BorderRadius.md, padding: Spacing.md },
  headerStat: { flex: 1, alignItems: 'center' },
  headerStatVal: { fontSize: 16, fontWeight: '800', color: Colors.white },
  headerStatLabel: { fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  headerDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.2)', marginHorizontal: 8 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: Colors.gray800, marginBottom: Spacing.md },
  quickAction: { flex: 1, alignItems: 'center', padding: Spacing.md, borderRadius: BorderRadius.md, borderWidth: 1 },
});
