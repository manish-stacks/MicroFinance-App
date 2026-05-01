// src/screens/agent/CollectPaymentScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, Alert,
  StyleSheet, Modal, FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { loansAPI, paymentsAPI } from '../../api';
import { Input, Button, Card, Badge, Currency, Loading, ScreenHeader } from '../../components';
import { Colors, Spacing, BorderRadius, Shadow } from '../../theme';
import { format } from 'date-fns';

export default function CollectPaymentScreen({ navigation, route }: any) {
  const { inst, loanId: routeLoanId } = route.params || {};
  const [loanSearch, setLoanSearch] = useState('');
  const [loans, setLoans] = useState<any[]>([]);
  const [selectedLoan, setSelectedLoan] = useState<any>(null);
  const [selectedInst, setSelectedInst] = useState<any>(inst || null);
  const [amount, setAmount] = useState(inst ? String(Number(inst.amount)) : '');
  const [payMode, setPayMode] = useState('CASH');
  const [notes, setNotes] = useState('');
  const [payDate, setPayDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [showLoanPicker, setShowLoanPicker] = useState(false);
  const [receiptId, setReceiptId] = useState('');
  const [success, setSuccess] = useState(false);

  const MODES = ['CASH', 'UPI', 'BANK_TRANSFER', 'CHEQUE', 'NEFT'];

  useEffect(() => {
    if (routeLoanId) loadLoan(routeLoanId);
  }, [routeLoanId]);

  const loadLoan = async (id: string) => {
    setLoading(true);
    try {
      const res = await loansAPI.get(id);
      setSelectedLoan(res.data.loan);
      if (!inst) {
        const nextDue = res.data.loan.installments?.find((i: any) => ['PENDING', 'OVERDUE'].includes(i.status));
        if (nextDue) { setSelectedInst(nextDue); setAmount(String(Number(nextDue.amount))); }
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const searchLoans = async (q: string) => {
    if (!q.trim()) return;
    setSearchLoading(true);
    try {
      const res = await loansAPI.list({ search: q, status: 'ACTIVE', limit: '10' });
      setLoans(res.data.loans || []);
    } catch (e) { } finally { setSearchLoading(false); }
  };

  const daysOverdue = selectedInst && selectedInst.status === 'OVERDUE'
    ? Math.floor((Date.now() - new Date(selectedInst.dueDate).getTime()) / 86400000) : 0;
  const lateFine = daysOverdue * Number(selectedLoan?.lateFine || 0);
  const total = Number(amount || 0) + lateFine;

  const handleSubmit = async () => {
    if (!selectedLoan) return Alert.alert('Error', 'Please select a loan');
    if (!amount || Number(amount) <= 0) return Alert.alert('Error', 'Enter a valid amount');
    setLoading(true);
    try {
      const res = await paymentsAPI.create({
        loanId: selectedLoan.id,
        instId: selectedInst?.id,
        amount: Number(amount),
        payMode, notes, paymentDate: payDate,
      });
      setReceiptId(res.data.payment?.id);
      setSuccess(true);
    } catch (err: any) {
      Alert.alert('Payment Failed', typeof err === 'string' ? err : 'Please try again');
    } finally { setLoading(false); }
  };

  if (success) return (
    <View style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <ScreenHeader title="Payment Recorded" onBack={() => navigation.goBack()} />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing['2xl'] }}>
        <View style={{ width: 100, height: 100, borderRadius: 50, backgroundColor: Colors.successBg, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing['2xl'] }}>
          <Text style={{ fontSize: 50 }}>✅</Text>
        </View>
        <Text style={{ fontSize: 24, fontWeight: '800', color: Colors.gray900, marginBottom: 8 }}>Payment Recorded!</Text>
        <Text style={{ fontSize: 16, color: Colors.gray500, marginBottom: 8 }}>₹{total.toLocaleString('en-IN')}</Text>
        <Text style={{ fontSize: 14, color: Colors.gray400, marginBottom: Spacing['2xl'] }}>Receipt No: {receiptId}</Text>
        <View style={{ gap: Spacing.md, width: '100%' }}>
          <Button title="🖨️ Print Receipt" onPress={() => navigation.navigate('Receipt', { paymentId: receiptId })} />
          <Button title="Record Another" onPress={() => { setSuccess(false); setSelectedLoan(null); setSelectedInst(null); setAmount(''); setNotes(''); }} variant="outline" />
          <Button title="Go to Dashboard" onPress={() => navigation.navigate('AgentDashboard')} variant="secondary" />
        </View>
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <ScreenHeader title="Collect Payment" subtitle="Record EMI collection" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingBottom: 100 }} keyboardShouldPersistTaps="handled">

        {/* Search Loan */}
        {!selectedLoan ? (
          <Card>
            <Text style={styles.label}>Search Loan / Customer</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <View style={{ flex: 1 }}>
                <Input value={loanSearch} onChangeText={setLoanSearch} placeholder="Loan number or customer name..."
                  icon={<Ionicons name="search-outline" size={18} color={Colors.gray400} />} />
              </View>
              <Button title="Search" onPress={() => { setShowLoanPicker(true); searchLoans(loanSearch); }} small style={{ alignSelf: 'flex-start', marginTop: 0 }} />
            </View>
          </Card>
        ) : (
          <Card style={{ borderLeftWidth: 4, borderLeftColor: Colors.primary }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <Text style={{ fontSize: 16, fontWeight: '700', color: Colors.gray900 }}>{selectedLoan.party?.name}</Text>
                <Text style={{ fontSize: 13, color: Colors.gray500, marginTop: 2 }}>{selectedLoan.loanNumber}</Text>
                <Text style={{ fontSize: 12, color: Colors.gray400 }}>{selectedLoan.party?.mobile1}</Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 4 }}>
                <Badge status={selectedLoan.status} />
                <TouchableOpacity onPress={() => { setSelectedLoan(null); setSelectedInst(null); setAmount(''); }}>
                  <Text style={{ fontSize: 12, color: Colors.danger, fontWeight: '600' }}>✕ Change</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Card>
        )}

        {/* Installment Info */}
        {selectedInst && (
          <Card style={{ borderLeftWidth: 4, borderLeftColor: selectedInst.status === 'OVERDUE' ? Colors.danger : Colors.warning }}>
            <Text style={styles.cardTitle}>EMI Details</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
              <View>
                <Text style={{ fontSize: 13, color: Colors.gray500 }}>EMI #{selectedInst.installmentNo}</Text>
                <Text style={{ fontSize: 13, color: Colors.gray500, marginTop: 4 }}>Due: {format(new Date(selectedInst.dueDate), 'dd MMM yyyy')}</Text>
                {daysOverdue > 0 && <Text style={{ fontSize: 12, color: Colors.danger, fontWeight: '600', marginTop: 4 }}>⚠️ {daysOverdue} days overdue</Text>}
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Currency amount={Number(selectedInst.amount)} size={18} />
                <Badge status={selectedInst.status} small />
              </View>
            </View>
          </Card>
        )}

        {/* Select Installment (if loan selected but no inst) */}
        {selectedLoan && !selectedInst && (
          <Card>
            <Text style={styles.cardTitle}>Select Installment</Text>
            {selectedLoan.installments?.filter((i: any) => ['PENDING', 'OVERDUE'].includes(i.status)).slice(0, 5).map((i: any) => (
              <TouchableOpacity key={i.id} onPress={() => { setSelectedInst(i); setAmount(String(Number(i.amount))); }}
                style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.md, borderRadius: BorderRadius.sm, borderWidth: 1, borderColor: Colors.gray200, marginBottom: 8 }}>
                <Text style={{ fontSize: 14, color: Colors.gray700 }}>EMI #{i.installmentNo} — {format(new Date(i.dueDate), 'dd MMM yyyy')}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Currency amount={Number(i.amount)} size={14} />
                  <Badge status={i.status} small />
                </View>
              </TouchableOpacity>
            ))}
          </Card>
        )}

        {/* Payment Details */}
        {selectedLoan && (
          <Card>
            <Text style={styles.cardTitle}>Payment Details</Text>
            <Input label="Amount (₹)" value={amount} onChangeText={setAmount} keyboardType="numeric" placeholder="0"
              icon={<Ionicons name="cash-outline" size={18} color={Colors.gray400} />} />

            {/* Payment Mode */}
            <Text style={styles.label}>Payment Mode</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: Spacing.md }}>
              {MODES.map(m => (
                <TouchableOpacity key={m} onPress={() => setPayMode(m)} style={[styles.modeBtn, payMode === m && styles.modeBtnActive]}>
                  <Text style={[styles.modeBtnText, payMode === m && styles.modeBtnTextActive]}>{m}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Input label="Notes (Optional)" value={notes} onChangeText={setNotes} placeholder="Any notes..." multiline />

            {/* Summary */}
            {Number(amount) > 0 && (
              <View style={{ backgroundColor: Colors.successBg, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.md }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                  <Text style={{ fontSize: 14, color: Colors.gray600 }}>Amount</Text>
                  <Currency amount={Number(amount)} color={Colors.gray700} />
                </View>
                {lateFine > 0 && (
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                    <Text style={{ fontSize: 14, color: Colors.danger }}>Late Fine ({daysOverdue}d)</Text>
                    <Currency amount={lateFine} color={Colors.danger} />
                  </View>
                )}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: Colors.gray300, paddingTop: 8, marginTop: 4 }}>
                  <Text style={{ fontSize: 16, fontWeight: '700', color: Colors.gray800 }}>Total</Text>
                  <Currency amount={total} size={18} color={Colors.success} />
                </View>
              </View>
            )}

            <Button title={loading ? 'Recording...' : `Confirm ₹${total.toLocaleString('en-IN')}`}
              onPress={handleSubmit} loading={loading} />
          </Card>
        )}
      </ScrollView>

      {/* Loan Search Modal */}
      <Modal visible={showLoanPicker} animationType="slide" presentationStyle="pageSheet">
        <View style={{ flex: 1, backgroundColor: Colors.gray50 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.xl, borderBottomWidth: 1, borderBottomColor: Colors.gray200, paddingTop: 56 }}>
            <Text style={{ fontSize: 18, fontWeight: '700' }}>Select Loan</Text>
            <TouchableOpacity onPress={() => setShowLoanPicker(false)}><Ionicons name="close" size={24} color={Colors.gray500} /></TouchableOpacity>
          </View>
          <View style={{ padding: Spacing.lg }}>
            <Input value={loanSearch} onChangeText={(t) => { setLoanSearch(t); searchLoans(t); }} placeholder="Search..." icon={<Ionicons name="search" size={18} color={Colors.gray400} />} />
          </View>
          {searchLoading ? <Loading /> : (
            <FlatList data={loans} keyExtractor={i => i.id} contentContainerStyle={{ paddingHorizontal: Spacing.lg }}
              renderItem={({ item }) => (
                <TouchableOpacity onPress={() => { setSelectedLoan(item); setShowLoanPicker(false); loadLoan(item.id); }} style={{ backgroundColor: Colors.white, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: 8, ...Shadow.sm }}>
                  <Text style={{ fontWeight: '700', color: Colors.gray900 }}>{item.party?.name}</Text>
                  <Text style={{ fontSize: 12, color: Colors.gray500, marginTop: 2 }}>{item.loanNumber} • {item.party?.mobile1}</Text>
                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
                    <Badge status={item.loanType} small />
                    <Badge status={item.status} small />
                  </View>
                </TouchableOpacity>
              )}
              ListEmptyComponent={<EmptyState icon="🔍" message="No loans found" sub="Try a different search term" />}
            />
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '600', color: Colors.gray600, marginBottom: 8 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: Colors.gray800, marginBottom: 4 },
  modeBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5, borderColor: Colors.gray300 },
  modeBtnActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryBg },
  modeBtnText: { fontSize: 13, fontWeight: '600', color: Colors.gray500 },
  modeBtnTextActive: { color: Colors.primary },
});
