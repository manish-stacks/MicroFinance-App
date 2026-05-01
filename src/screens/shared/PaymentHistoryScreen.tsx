// src/screens/shared/PaymentHistoryScreen.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { paymentsAPI } from '../../api';
import { Card, Badge, Currency, Loading, EmptyState, ScreenHeader } from '../../components';
import { Colors, Spacing } from '../../theme';
import { format } from 'date-fns';

export default function PaymentHistoryScreen({ navigation }: any) {
  const [payments, setPayments] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (reset = false) => {
    const pg = reset ? 1 : page;
    try {
      const res = await paymentsAPI.list({ page: pg, limit: 20 });
      if (reset || pg === 1) setPayments(res.data.payments);
      else setPayments(p => [...p, ...res.data.payments]);
      setTotal(res.data.total);
      if (reset) setPage(1);
    } catch (e) { console.error(e); } finally { setLoading(false); setRefreshing(false); }
  }, [page]);

  useEffect(() => { load(true); }, []);

  return (
    <View style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <ScreenHeader title="Payment History" subtitle={`${total} records`} onBack={() => navigation.goBack()} />
      {loading && page === 1 ? <Loading fullScreen /> : (
        <FlatList data={payments} keyExtractor={i => i.id} contentContainerStyle={{ padding: Spacing.lg, paddingBottom: 100 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(true); }} tintColor={Colors.primary} />}
          onEndReached={() => { if (payments.length < total) { setPage(p => p + 1); load(); } }}
          onEndReachedThreshold={0.3}
          ListEmptyComponent={<EmptyState icon="💳" message="No payments yet" />}
          renderItem={({ item: pay }) => (
            <TouchableOpacity activeOpacity={0.8} onPress={() => navigation.navigate('Receipt', { paymentId: pay.id })}>
              <Card style={{ marginBottom: Spacing.sm }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 12, fontFamily: 'monospace', color: Colors.gray400 }}>{pay.receiptNumber}</Text>
                    <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.gray900, marginTop: 2 }}>{pay.loan?.party?.name}</Text>
                    <Text style={{ fontSize: 12, color: Colors.gray500, marginTop: 2 }}>{format(new Date(pay.paymentDate), 'dd MMM yyyy')} • {pay.paymentMode}</Text>
                    {pay.agent?.name && <Text style={{ fontSize: 11, color: Colors.gray400, marginTop: 2 }}>Agent: {pay.agent.name}</Text>}
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 4 }}>
                    <Currency amount={Number(pay.totalAmount)} color={Colors.success} size={17} />
                    {Number(pay.fineAmount) > 0 && <Text style={{ fontSize: 11, color: Colors.danger }}>Fine: ₹{Number(pay.fineAmount).toLocaleString('en-IN')}</Text>}
                    <Text style={{ fontSize: 11, color: Colors.primary }}>🖨️ Receipt</Text>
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
