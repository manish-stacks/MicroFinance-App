// src/screens/shared/LoanDetailScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { loansAPI, paymentsAPI } from '../../api';
import { Card, InfoRow, Badge, Currency, Loading, ScreenHeader, Button } from '../../components';
import { Colors, Spacing, BorderRadius } from '../../theme';
import { format } from 'date-fns';
import { useAuthStore } from '../../store/authStore';

export default function LoanDetailScreen({ navigation, route }: any) {
  const { loanId } = route.params;
  const { user } = useAuthStore();
  const [loan, setLoan] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [closing, setClosing] = useState(false);

  const load = async () => {
    try { const r = await loansAPI.get(loanId); setLoan(r.data.loan); }
    catch (e) { console.error(e); } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [loanId]);

  const handleClose = () => {
    Alert.alert('Close Loan', 'Are you sure you want to close this loan?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Close', style: 'destructive', onPress: async () => {
        setClosing(true);
        try { await loansAPI.close(loanId); load(); Alert.alert('✅', 'Loan closed successfully'); }
        catch (e: any) { Alert.alert('Error', typeof e === 'string' ? e : 'Failed to close loan'); }
        finally { setClosing(false); }
      }},
    ]);
  };

  if (loading) return <Loading fullScreen />;
  if (!loan) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Text>Loan not found</Text></View>;

  const paidC = loan.installments?.filter((i: any) => i.status === 'PAID').length || 0;
  const overdueC = loan.installments?.filter((i: any) => i.status === 'OVERDUE').length || 0;
  const totalI = loan.installments?.length || 0;
  const canAdmin = user?.role === 'ADMIN' || user?.role === 'SUB_ADMIN';

  const SBADGE: Record<string, string> = { PAID: 'PAID', OVERDUE: 'OVERDUE', PENDING: 'PENDING', PARTIAL: 'PARTIAL' };

  return (
    <View style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <ScreenHeader title={loan.loanNumber} subtitle={`${loan.party?.name} • ${loan.loanType.replace('_', ' ')}`} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingBottom: 100 }}>

        {/* Stats Row */}
        <View style={{ flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.md }}>
          {[
            { l: 'Loan Amount', v: `₹${Number(loan.loanAmount).toLocaleString('en-IN')}`, c: Colors.primary },
            { l: 'Paid', v: `₹${Number(loan.totalPaid).toLocaleString('en-IN')}`, c: Colors.success },
            { l: 'Overdue', v: String(overdueC), c: overdueC > 0 ? Colors.danger : Colors.gray500 },
          ].map(s => (
            <Card key={s.l} style={{ flex: 1, padding: 12 }}>
              <Text style={{ fontSize: 11, color: Colors.gray400, marginBottom: 4 }}>{s.l}</Text>
              <Text style={{ fontSize: 15, fontWeight: '800', color: s.c }}>{s.v}</Text>
            </Card>
          ))}
        </View>

        {/* Progress */}
        {totalI > 0 && (
          <Card>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text style={{ fontSize: 14, fontWeight: '600', color: Colors.gray700 }}>EMI Progress</Text>
              <Text style={{ fontSize: 13, color: Colors.gray500 }}>{paidC}/{totalI} ({Math.round((paidC / totalI) * 100)}%)</Text>
            </View>
            <View style={{ height: 8, backgroundColor: Colors.gray100, borderRadius: 4, overflow: 'hidden' }}>
              <View style={{ height: 8, backgroundColor: Colors.success, borderRadius: 4, width: `${(paidC / totalI) * 100}%` }} />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: 10 }}>
              {[['Paid', paidC, Colors.success], ['Pending', totalI - paidC - overdueC, Colors.warning], ['Overdue', overdueC, Colors.danger]].map(([l, v, c]) => (
                <View key={l as string} style={{ alignItems: 'center' }}>
                  <Text style={{ fontSize: 16, fontWeight: '800', color: c as string }}>{v as number}</Text>
                  <Text style={{ fontSize: 11, color: Colors.gray400, marginTop: 2 }}>{l as string}</Text>
                </View>
              ))}
            </View>
          </Card>
        )}

        {/* Actions */}
        <Card>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {loan.status === 'ACTIVE' && (
              <Button title="💰 Record Payment" onPress={() => navigation.navigate('CollectPayment', { loanId })} small style={{ flex: 1 }} />
            )}
            <Button title="📒 Passbook" onPress={() => navigation.navigate('WebDoc', { url: loansAPI.passbookUrl(loanId), title: 'Loan Passbook' })} variant="outline" small style={{ flex: 1 }} />
            {canAdmin && loan.status === 'ACTIVE' && (
              <Button title="❌ Close Loan" onPress={handleClose} loading={closing} variant="danger" small style={{ flex: 1 }} />
            )}
          </View>
        </Card>

        {/* Loan Info */}
        <Card>
          <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.gray800, marginBottom: 12 }}>Loan Details</Text>
          <InfoRow label="Status" value={loan.status} />
          <InfoRow label="Start Date" value={format(new Date(loan.startDate), 'dd MMM yyyy')} />
          {loan.installmentType && <InfoRow label="Frequency" value={loan.installmentType} />}
          {loan.installmentAmount && <InfoRow label="EMI Amount" value={`₹${Number(loan.installmentAmount).toLocaleString('en-IN')}`} />}
          {loan.totalInstallments && <InfoRow label="Total EMIs" value={String(loan.totalInstallments)} />}
          {loan.lateFine && <InfoRow label="Late Fine/Day" value={`₹${Number(loan.lateFine).toLocaleString('en-IN')}`} />}
          {loan.monthlyInterest && <InfoRow label="Monthly Interest" value={`₹${Number(loan.monthlyInterest).toLocaleString('en-IN')}`} />}
          {loan.depositAmount && <InfoRow label="Deposit Amount" value={`₹${Number(loan.depositAmount).toLocaleString('en-IN')}`} />}
          {loan.maturityAmount && <InfoRow label="Maturity Amount" value={`₹${Number(loan.maturityAmount).toLocaleString('en-IN')}`} />}
          {loan.totalPayable && <InfoRow label="Total Payable" value={`₹${Number(loan.totalPayable).toLocaleString('en-IN')}`} />}
        </Card>

        {/* Installments */}
        <Text style={{ fontSize: 17, fontWeight: '700', color: Colors.gray800, marginBottom: 12 }}>EMI Schedule</Text>
        {loan.installments?.slice(0, 20).map((inst: any) => (
          <TouchableOpacity key={inst.id} activeOpacity={0.8}
            onPress={() => loan.status === 'ACTIVE' && ['PENDING', 'OVERDUE', 'PARTIAL'].includes(inst.status) && navigation.navigate('CollectPayment', { inst, loanId })}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: Colors.white, padding: 12, borderRadius: BorderRadius.sm, marginBottom: 6, borderLeftWidth: 3, borderLeftColor: inst.status === 'PAID' ? Colors.success : inst.status === 'OVERDUE' ? Colors.danger : Colors.warning }}>
              <View>
                <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.gray800 }}>EMI #{inst.installmentNo}</Text>
                <Text style={{ fontSize: 11, color: Colors.gray400, marginTop: 2 }}>{format(new Date(inst.dueDate), 'dd MMM yyyy')}</Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 4 }}>
                <Currency amount={Number(inst.amount)} size={14} />
                <Badge status={inst.status} small />
              </View>
            </View>
          </TouchableOpacity>
        ))}

        {/* Payment History */}
        {loan.payments?.length > 0 && (
          <>
            <Text style={{ fontSize: 17, fontWeight: '700', color: Colors.gray800, marginVertical: 12 }}>Payment History</Text>
            {loan.payments?.slice(0, 10).map((pay: any) => (
              <Card key={pay.id} style={{ marginBottom: Spacing.sm }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <View>
                    <Text style={{ fontSize: 12, fontFamily: 'monospace', color: Colors.gray500 }}>{pay.receiptNumber}</Text>
                    <Text style={{ fontSize: 13, fontWeight: '600', color: Colors.gray800, marginTop: 2 }}>{format(new Date(pay.paymentDate), 'dd MMM yyyy')}</Text>
                    <Text style={{ fontSize: 11, color: Colors.gray400, marginTop: 2 }}>{pay.paymentMode}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Currency amount={Number(pay.totalAmount)} color={Colors.success} size={16} />
                    {Number(pay.fineAmount) > 0 && <Text style={{ fontSize: 11, color: Colors.danger }}>Fine: ₹{Number(pay.fineAmount).toLocaleString('en-IN')}</Text>}
                  </View>
                </View>
              </Card>
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
}
