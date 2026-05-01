// src/screens/user/UserLoansScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { loansAPI } from '../../api';
import { Card, Badge, Currency, Loading, EmptyState, ScreenHeader } from '../../components';
import { Colors, Spacing } from '../../theme';
import { format } from 'date-fns';

export default function UserLoansScreen({ navigation }: any) {
  const [loans, setLoans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try { const r = await loansAPI.list({ limit: '20' }); setLoans(r.data.loans || []); }
    catch (e) { console.error(e); } finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { load(); }, []);

  return (
    <View style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <ScreenHeader title="My Loans" subtitle={`${loans.length} loan accounts`} onBack={() => navigation.goBack()} />
      {loading ? <Loading fullScreen /> : (
        <FlatList data={loans} keyExtractor={i => i.id}
          contentContainerStyle={{ padding: Spacing.lg, paddingBottom: 100 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={Colors.primary} />}
          ListEmptyComponent={<EmptyState icon="🏦" message="No loans found" sub="Contact your agent for loan details" />}
          renderItem={({ item: loan }) => {
            const paidC = loan.installments?.filter((i: any) => i.status === 'PAID').length || 0;
            const totalI = loan.installments?.length || 0;
            const nextDue = loan.installments?.find((i: any) => ['PENDING', 'OVERDUE'].includes(i.status));
            return (
              <TouchableOpacity activeOpacity={0.8} onPress={() => navigation.navigate('LoanDetail', { loanId: loan.id })}>
                <Card style={{ marginBottom: Spacing.md }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
                    <View>
                      <Text style={{ fontSize: 12, fontFamily: 'monospace', color: Colors.gray400 }}>{loan.loanNumber}</Text>
                      <Currency amount={Number(loan.loanAmount)} size={20} />
                      <Text style={{ fontSize: 12, color: Colors.gray400, marginTop: 4 }}>Started: {format(new Date(loan.startDate), 'dd MMM yyyy')}</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end', gap: 6 }}>
                      <Badge status={loan.status} />
                      <Badge status={loan.loanType} small />
                    </View>
                  </View>

                  {totalI > 0 && (
                    <View style={{ marginBottom: 12 }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                        <Text style={{ fontSize: 12, color: Colors.gray500 }}>EMIs: {paidC}/{totalI}</Text>
                        <Text style={{ fontSize: 12, color: Colors.success, fontWeight: '600' }}>Paid: ₹{Number(loan.totalPaid).toLocaleString('en-IN')}</Text>
                      </View>
                      <View style={{ height: 6, backgroundColor: Colors.gray100, borderRadius: 3, overflow: 'hidden' }}>
                        <View style={{ height: 6, backgroundColor: Colors.success, borderRadius: 3, width: `${totalI > 0 ? (paidC / totalI) * 100 : 0}%` }} />
                      </View>
                    </View>
                  )}

                  {nextDue && (
                    <View style={{ backgroundColor: nextDue.status === 'OVERDUE' ? Colors.dangerBg : Colors.warningBg, padding: 10, borderRadius: 8 }}>
                      <Text style={{ fontSize: 12, color: nextDue.status === 'OVERDUE' ? Colors.danger : Colors.warning, fontWeight: '600' }}>
                        {nextDue.status === 'OVERDUE' ? '⚠️ Overdue' : '📅 Next Due'}: ₹{Number(nextDue.amount).toLocaleString('en-IN')} on {format(new Date(nextDue.dueDate), 'dd MMM yyyy')}
                      </Text>
                    </View>
                  )}
                </Card>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
  );
}
