// src/screens/agent/AgentLoansScreen.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { loansAPI } from '../../api';
import { Card, Badge, Currency, Loading, EmptyState, ScreenHeader } from '../../components';
import { Colors, Spacing, BorderRadius } from '../../theme';
import { format } from 'date-fns';

export default function AgentLoansScreen({ navigation }: any) {
  const [loans, setLoans] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ACTIVE');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);

  const load = useCallback(async (reset = false) => {
    const pg = reset ? 1 : page;
    try {
      const res = await loansAPI.list({ search, status: statusFilter, page: pg, limit: 15 });
      if (reset || pg === 1) setLoans(res.data.loans);
      else setLoans(l => [...l, ...res.data.loans]);
      setTotal(res.data.total);
      if (reset) setPage(1);
    } catch (e) { console.error(e); } finally { setLoading(false); setRefreshing(false); }
  }, [search, statusFilter, page]);

  useEffect(() => { load(true); }, [search, statusFilter]);

  const TYPE_EMOJI: Record<string, string> = { SIMPLE: '📋', MONTHLY_INTEREST: '📈', RECURRING: '💰' };

  return (
    <View style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <ScreenHeader title="My Loans" subtitle={`${total} loans`} onBack={() => navigation.goBack()} />

      <View style={{ backgroundColor: Colors.white, padding: Spacing.lg, borderBottomWidth: 1, borderBottomColor: Colors.gray100 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.gray50, borderRadius: BorderRadius.md, paddingHorizontal: 12, borderWidth: 1, borderColor: Colors.gray200, marginBottom: 10 }}>
          <Ionicons name="search-outline" size={18} color={Colors.gray400} />
          <TextInput value={search} onChangeText={setSearch} placeholder="Search loan or customer..." placeholderTextColor={Colors.gray400}
            style={{ flex: 1, padding: 12, fontSize: 14 }} />
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {['ACTIVE', 'OVERDUE', 'CLOSED', ''].map(s => (
            <TouchableOpacity key={s} onPress={() => setStatusFilter(s)}
              style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, backgroundColor: statusFilter === s ? Colors.primary : Colors.gray100 }}>
              <Text style={{ fontSize: 12, fontWeight: '600', color: statusFilter === s ? Colors.white : Colors.gray500 }}>{s || 'All'}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {loading && page === 1 ? <Loading fullScreen /> : (
        <FlatList data={loans} keyExtractor={i => i.id} contentContainerStyle={{ padding: Spacing.lg, paddingBottom: 100 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(true); }} tintColor={Colors.primary} />}
          onEndReached={() => { if (loans.length < total) { setPage(p => p + 1); load(); } }}
          onEndReachedThreshold={0.3}
          ListEmptyComponent={<EmptyState icon="🏦" message="No loans found" />}
          renderItem={({ item: loan }) => (
            <TouchableOpacity activeOpacity={0.8} onPress={() => navigation.navigate('LoanDetail', { loanId: loan.id })}>
              <Card style={{ marginBottom: Spacing.sm }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <Text style={{ fontSize: 15 }}>{TYPE_EMOJI[loan.loanType]}</Text>
                      <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.gray900 }}>{loan.party?.name}</Text>
                    </View>
                    <Text style={{ fontSize: 12, color: Colors.gray400, fontFamily: 'monospace' }}>{loan.loanNumber}</Text>
                    <Text style={{ fontSize: 12, color: Colors.gray500, marginTop: 4 }}>Started: {format(new Date(loan.startDate), 'dd MMM yyyy')}</Text>
                    {loan.installments?.[0] && (
                      <Text style={{ fontSize: 12, color: Colors.warning, marginTop: 2 }}>
                        Next due: {format(new Date(loan.installments[0].dueDate), 'dd MMM yyyy')}
                      </Text>
                    )}
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 6 }}>
                    <Currency amount={Number(loan.loanAmount)} size={16} />
                    <Badge status={loan.status} small />
                    <Text style={{ fontSize: 11, color: Colors.success }}>Paid: ₹{Number(loan.totalPaid).toLocaleString('en-IN')}</Text>
                  </View>
                </View>
              </Card>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}
