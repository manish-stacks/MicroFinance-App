// src/screens/agent/CollectionSheetScreen.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, RefreshControl, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { loansAPI } from '../../api';
import { Card, Badge, Currency, Loading, EmptyState, ScreenHeader } from '../../components';
import { Colors, Spacing, BorderRadius } from '../../theme';
import { format } from 'date-fns';

export default function CollectionSheetScreen({ navigation }: any) {
  const [dues, setDues] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<'all' | 'today' | 'overdue'>('all');
  const today = new Date().toISOString().split('T')[0];

  const load = useCallback(async () => {
    try {
      const res = await loansAPI.list({ status: 'ACTIVE', limit: '200' });
      const all: any[] = [];
      for (const loan of res.data.loans || []) {
        for (const inst of loan.installments || []) {
          const dd = new Date(inst.dueDate).toISOString().split('T')[0];
          if (dd <= today && ['PENDING', 'OVERDUE'].includes(inst.status)) {
            all.push({ ...inst, loan });
          }
        }
      }
      all.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
      setDues(all);
    } catch (e) { console.error(e); } finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, []);

  const filtered = tab === 'today' ? dues.filter(d => new Date(d.dueDate).toISOString().split('T')[0] === today)
    : tab === 'overdue' ? dues.filter(d => d.status === 'OVERDUE') : dues;

  const totalDue = filtered.reduce((s, i) => s + Number(i.amount), 0);

  return (
    <View style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <ScreenHeader title="Collection Sheet" subtitle={format(new Date(), 'dd MMM yyyy')} onBack={() => navigation.goBack()} />

      {/* Summary Bar */}
      <View style={{ flexDirection: 'row', backgroundColor: Colors.white, paddingVertical: 12, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: Colors.gray100 }}>
        {[
          { label: 'Total Due', val: `₹${totalDue.toLocaleString('en-IN')}`, color: Colors.primary },
          { label: 'Records', val: String(filtered.length), color: Colors.gray700 },
          { label: 'Overdue', val: String(dues.filter(d => d.status === 'OVERDUE').length), color: Colors.danger },
        ].map(s => (
          <View key={s.label} style={{ flex: 1, alignItems: 'center' }}>
            <Text style={{ fontSize: 16, fontWeight: '800', color: s.color }}>{s.val}</Text>
            <Text style={{ fontSize: 11, color: Colors.gray400, marginTop: 2 }}>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* Tabs */}
      <View style={{ flexDirection: 'row', backgroundColor: Colors.white, paddingHorizontal: 16, paddingBottom: 0, borderBottomWidth: 1, borderBottomColor: Colors.gray100 }}>
        {(['all', 'today', 'overdue'] as const).map(t => (
          <TouchableOpacity key={t} onPress={() => setTab(t)} style={[styles.tab, tab === t && styles.tabActive]}>
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>{t.charAt(0).toUpperCase() + t.slice(1)}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? <Loading fullScreen /> : (
        <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={Colors.primary} />}
          contentContainerStyle={{ padding: Spacing.lg, paddingBottom: 100 }}>
          {!filtered.length ? <EmptyState icon="✅" message="No dues" sub="All clear for this filter" /> : (
            filtered.map((inst, idx) => {
              const daysOv = inst.status === 'OVERDUE' ? Math.floor((Date.now() - new Date(inst.dueDate).getTime()) / 86400000) : 0;
              const isToday = new Date(inst.dueDate).toISOString().split('T')[0] === today;
              return (
                <TouchableOpacity key={inst.id} activeOpacity={0.8}
                  onPress={() => navigation.navigate('CollectPayment', { inst, loanId: inst.loan?.id })}>
                  <Card style={{ marginBottom: Spacing.sm, borderLeftWidth: 3, borderLeftColor: inst.status === 'OVERDUE' ? Colors.danger : Colors.primary }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                          <Text style={{ fontWeight: '700', fontSize: 15, color: Colors.gray900 }}>{inst.loan?.party?.name}</Text>
                          {isToday && <View style={{ backgroundColor: Colors.primaryBg, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 }}><Text style={{ fontSize: 9, fontWeight: '700', color: Colors.primary }}>TODAY</Text></View>}
                        </View>
                        <Text style={{ fontSize: 12, color: Colors.gray500, marginTop: 2 }}>{inst.loan?.party?.mobile1} • EMI #{inst.installmentNo}</Text>
                        <Text style={{ fontSize: 11, color: Colors.gray400, marginTop: 2 }}>Due: {format(new Date(inst.dueDate), 'dd MMM yyyy')}</Text>
                        {daysOv > 0 && <Text style={{ fontSize: 11, color: Colors.danger, fontWeight: '600', marginTop: 2 }}>⚠️ {daysOv} days overdue</Text>}
                      </View>
                      <View style={{ alignItems: 'flex-end', gap: 6 }}>
                        <Currency amount={Number(inst.amount)} size={17} />
                        <Badge status={inst.status} small />
                        <View style={{ backgroundColor: Colors.success, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}>
                          <Text style={{ color: Colors.white, fontSize: 11, fontWeight: '700' }}>Collect</Text>
                        </View>
                      </View>
                    </View>
                  </Card>
                </TouchableOpacity>
              );
            })
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: Colors.primary },
  tabText: { fontSize: 13, fontWeight: '600', color: Colors.gray400 },
  tabTextActive: { color: Colors.primary },
});
