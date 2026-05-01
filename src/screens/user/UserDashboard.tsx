// src/screens/user/UserDashboard.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, RefreshControl, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { loansAPI, paymentsAPI } from '../../api';
import { Card, Badge, Currency, Loading, EmptyState } from '../../components';
import { Colors, Spacing, BorderRadius, Shadow } from '../../theme';
import { format } from 'date-fns';
import { useAuthStore } from '../../store/authStore';

export default function UserDashboard({ navigation }: any) {
  const { user } = useAuthStore();
  const [loans, setLoans] = useState<any[]>([]);
  const [recentPayments, setRecentPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [loansRes, payRes] = await Promise.all([
        loansAPI.list({ limit: '10' }),
        paymentsAPI.list({ limit: '5' }),
      ]);
      setLoans(loansRes.data.loans || []);
      setRecentPayments(payRes.data.payments || []);
    } catch (e) { console.error(e); } finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, []);

  if (loading) return <Loading fullScreen />;

  const activeLoan = loans.find(l => l.status === 'ACTIVE');
  const totalPaid = loans.reduce((s, l) => s + Number(l.totalPaid || 0), 0);
  const nextDue = activeLoan?.installments?.[0];

  return (
    <View style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>Hello 👋</Text>
            <Text style={styles.userName}>{user?.name}</Text>
            <Text style={styles.sub}>{format(new Date(), 'EEEE, dd MMM yyyy')}</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('Profile')} style={styles.avatarBtn}>
            <Text style={styles.avatarText}>{user?.name?.charAt(0)}</Text>
          </TouchableOpacity>
        </View>

        {/* Summary Card inside header */}
        {activeLoan && (
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryVal}>₹{Number(activeLoan.loanAmount).toLocaleString('en-IN')}</Text>
                <Text style={styles.summaryLabel}>Loan Amount</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={styles.summaryVal}>₹{Number(activeLoan.totalPaid).toLocaleString('en-IN')}</Text>
                <Text style={styles.summaryLabel}>Total Paid</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryVal, { color: '#fca5a5' }]}>₹{Number(activeLoan.pendingAmount || 0).toLocaleString('en-IN')}</Text>
                <Text style={styles.summaryLabel}>Pending</Text>
              </View>
            </View>
          </View>
        )}
      </LinearGradient>

      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={Colors.primary} />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: Spacing.lg, paddingBottom: 100 }}
      >
        {/* Next Due Banner */}
        {nextDue && (
          <LinearGradient colors={[Colors.warning, '#d97706']} style={styles.dueBanner}>
            <View>
              <Text style={{ color: Colors.white, fontSize: 13, fontWeight: '600' }}>⏰ Next EMI Due</Text>
              <Text style={{ color: Colors.white, fontSize: 20, fontWeight: '800', marginTop: 2 }}>
                ₹{Number(nextDue.amount).toLocaleString('en-IN')}
              </Text>
              <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 4 }}>
                {format(new Date(nextDue.dueDate), 'dd MMMM yyyy')}
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Badge status={nextDue.status} />
              {nextDue.status === 'OVERDUE' && (
                <Text style={{ color: '#fca5a5', fontSize: 11, marginTop: 6 }}>
                  {Math.floor((Date.now() - new Date(nextDue.dueDate).getTime()) / 86400000)}d overdue
                </Text>
              )}
            </View>
          </LinearGradient>
        )}

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={{ flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.xl }}>
          {[
            { icon: '🏦', label: 'My Loans', screen: 'UserLoans' },
            { icon: '💳', label: 'Payments', screen: 'PaymentHistory' },
            { icon: '📒', label: 'Passbook', screen: activeLoan ? 'WebDoc' : null, params: activeLoan ? { url: loansAPI.passbookUrl(activeLoan.id), title: 'Loan Passbook' } : null },
            { icon: '👤', label: 'Profile', screen: 'Profile' },
          ].map(a => (
            <TouchableOpacity key={a.label}
              onPress={() => a.screen && navigation.navigate(a.screen, a.params || {})}
              style={[styles.quickAction, !a.screen && { opacity: 0.4 }]}
              disabled={!a.screen}
            >
              <Text style={{ fontSize: 26 }}>{a.icon}</Text>
              <Text style={{ fontSize: 11, fontWeight: '600', color: Colors.gray600, marginTop: 6, textAlign: 'center' }}>{a.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* My Loans */}
        <Text style={styles.sectionTitle}>My Loans</Text>
        {!loans.length ? (
          <Card><EmptyState icon="🏦" message="No loans found" sub="Contact your agent for loan information" /></Card>
        ) : (
          loans.map(loan => {
            const paidC = loan.installments?.filter((i: any) => i.status === 'PAID').length || 0;
            const totalI = loan.installments?.length || 0;
            return (
              <TouchableOpacity key={loan.id} activeOpacity={0.8} onPress={() => navigation.navigate('LoanDetail', { loanId: loan.id })}>
                <Card style={{ marginBottom: Spacing.md }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <View>
                      <Text style={{ fontSize: 12, fontFamily: 'monospace', color: Colors.gray400 }}>{loan.loanNumber}</Text>
                      <Currency amount={Number(loan.loanAmount)} size={20} />
                      <Text style={{ fontSize: 12, color: Colors.gray400, marginTop: 4 }}>
                        Started: {format(new Date(loan.startDate), 'dd MMM yyyy')}
                      </Text>
                    </View>
                    <View style={{ alignItems: 'flex-end', gap: 6 }}>
                      <Badge status={loan.status} />
                      <Badge status={loan.loanType} small />
                    </View>
                  </View>

                  {totalI > 0 && (
                    <View>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                        <Text style={{ fontSize: 12, color: Colors.gray500 }}>EMI Progress: {paidC}/{totalI}</Text>
                        <Text style={{ fontSize: 12, color: Colors.success, fontWeight: '600' }}>
                          Paid: ₹{Number(loan.totalPaid).toLocaleString('en-IN')}
                        </Text>
                      </View>
                      <View style={{ height: 6, backgroundColor: Colors.gray100, borderRadius: 3, overflow: 'hidden' }}>
                        <View style={{ height: 6, backgroundColor: Colors.success, borderRadius: 3, width: `${(paidC / totalI) * 100}%` }} />
                      </View>
                    </View>
                  )}

                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                    <TouchableOpacity onPress={() => navigation.navigate('LoanDetail', { loanId: loan.id })}
                      style={{ flex: 1, backgroundColor: Colors.primaryBg, padding: 8, borderRadius: BorderRadius.sm, alignItems: 'center' }}>
                      <Text style={{ fontSize: 12, fontWeight: '600', color: Colors.primary }}>View Details</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => navigation.navigate('WebDoc', { url: loansAPI.passbookUrl(loan.id), title: 'Passbook' })}
                      style={{ flex: 1, backgroundColor: Colors.gray100, padding: 8, borderRadius: BorderRadius.sm, alignItems: 'center' }}>
                      <Text style={{ fontSize: 12, fontWeight: '600', color: Colors.gray600 }}>📒 Passbook</Text>
                    </TouchableOpacity>
                  </View>
                </Card>
              </TouchableOpacity>
            );
          })
        )}

        {/* Recent Payments */}
        {recentPayments.length > 0 && (
          <>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <Text style={styles.sectionTitle}>Recent Payments</Text>
              <TouchableOpacity onPress={() => navigation.navigate('PaymentHistory')}>
                <Text style={{ fontSize: 13, color: Colors.primary, fontWeight: '600' }}>View All</Text>
              </TouchableOpacity>
            </View>
            {recentPayments.map(pay => (
              <TouchableOpacity key={pay.id} activeOpacity={0.8} onPress={() => navigation.navigate('Receipt', { paymentId: pay.id })}>
                <Card style={{ marginBottom: Spacing.sm }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <View>
                      <Text style={{ fontSize: 13, fontWeight: '600', color: Colors.gray800 }}>
                        {format(new Date(pay.paymentDate), 'dd MMM yyyy')}
                      </Text>
                      <Text style={{ fontSize: 11, color: Colors.gray400, marginTop: 2, fontFamily: 'monospace' }}>{pay.receiptNumber}</Text>
                      <Text style={{ fontSize: 11, color: Colors.gray400, marginTop: 2 }}>{pay.paymentMode}</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Currency amount={Number(pay.totalAmount)} color={Colors.success} />
                      <Text style={{ fontSize: 11, color: Colors.primary, marginTop: 4 }}>🖨️ Receipt</Text>
                    </View>
                  </View>
                </Card>
              </TouchableOpacity>
            ))}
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
  sub: { fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 2 },
  avatarBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 18, fontWeight: '800', color: Colors.white },
  summaryCard: { backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: BorderRadius.md, padding: Spacing.md },
  summaryRow: { flexDirection: 'row', alignItems: 'center' },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryVal: { fontSize: 16, fontWeight: '800', color: Colors.white },
  summaryLabel: { fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  summaryDivider: { width: 1, height: 36, backgroundColor: 'rgba(255,255,255,0.2)' },
  dueBanner: { borderRadius: BorderRadius.lg, padding: Spacing.lg, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.xl, ...Shadow.md },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: Colors.gray800, marginBottom: Spacing.md },
  quickAction: { flex: 1, backgroundColor: Colors.white, borderRadius: BorderRadius.md, padding: Spacing.md, alignItems: 'center', ...Shadow.sm },
});
