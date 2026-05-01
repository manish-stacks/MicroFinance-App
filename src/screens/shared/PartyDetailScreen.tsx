// src/screens/shared/PartyDetailScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { partiesAPI, loansAPI } from '../../api';
import { Card, InfoRow, Badge, Currency, Loading, ScreenHeader, Button } from '../../components';
import { Colors, Spacing } from '../../theme';
import { format } from 'date-fns';

export default function PartyDetailScreen({ navigation, route }: any) {
  const { partyId } = route.params;
  const [party, setParty] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sendingReminder, setSendingReminder] = useState(false);

  useEffect(() => {
    partiesAPI.get(partyId).then(r => setParty(r.data.party)).catch(console.error).finally(() => setLoading(false));
  }, [partyId]);

  const sendReminder = async (type: string) => {
    setSendingReminder(true);
    try {
      await partiesAPI.sendReminder(partyId, type);
      Alert.alert('✅ Success', `Reminder sent via ${type}`);
    } catch (e: any) { Alert.alert('Error', typeof e === 'string' ? e : 'Failed to send reminder'); }
    finally { setSendingReminder(false); }
  };

  if (loading) return <Loading fullScreen />;
  if (!party) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Text>Party not found</Text></View>;

  const activeLoan = party.loans?.find((l: any) => l.status === 'ACTIVE');

  return (
    <View style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <ScreenHeader title={party.name} subtitle={party.customerId} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingBottom: 100 }}>

        {/* Profile Card */}
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.primaryBg, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 22, fontWeight: '800', color: Colors.primary }}>{party.name.charAt(0)}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 18, fontWeight: '800', color: Colors.gray900 }}>{party.name}</Text>
              <TouchableOpacity onPress={() => Linking.openURL(`tel:${party.mobile1}`)}>
                <Text style={{ fontSize: 14, color: Colors.primary, marginTop: 2 }}>📞 {party.mobile1}</Text>
              </TouchableOpacity>
              {party.city && <Text style={{ fontSize: 12, color: Colors.gray400, marginTop: 2 }}>📍 {[party.city, party.state].filter(Boolean).join(', ')}</Text>}
            </View>
            <View style={{ alignItems: 'center' }}>
              <Currency amount={Number(party.loanLimit)} size={16} />
              <Text style={{ fontSize: 10, color: Colors.gray400, marginTop: 2 }}>Limit</Text>
            </View>
          </View>
        </Card>

        {/* Actions */}
        {activeLoan && (
          <Card>
            <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.gray800, marginBottom: 12 }}>Actions</Text>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              <Button title="💰 Collect" onPress={() => navigation.navigate('CollectPayment', { loanId: activeLoan.id })} small style={{ flex: 1 }} />
              <Button title="📱 SMS" onPress={() => sendReminder('sms')} loading={sendingReminder} variant="outline" small style={{ flex: 1 }} />
              <Button title="📧 Email" onPress={() => sendReminder('email')} loading={sendingReminder} variant="outline" small style={{ flex: 1 }} />
            </View>
          </Card>
        )}

        {/* Info */}
        <Card>
          <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.gray800, marginBottom: 12 }}>Personal Info</Text>
          <InfoRow label="Father's Name" value={party.fatherName} />
          <InfoRow label="Mobile 2" value={party.mobile2} />
          <InfoRow label="Email" value={party.email} />
          <InfoRow label="Occupation" value={party.occupation} />
          <InfoRow label="Aadhaar" value={party.aadhaar} />
          <InfoRow label="PAN" value={party.pan} />
          <InfoRow label="ID Proof" value={party.idProofType ? `${party.idProofType}: ${party.idProofNumber || ''}` : null} />
          <InfoRow label="Address Proof" value={party.addressProofType ? `${party.addressProofType}: ${party.addressProofNumber || ''}` : null} />
          <InfoRow label="Bank" value={party.bankName} />
          <InfoRow label="Account" value={party.bankAccountNo} />
        </Card>

        {/* Loans */}
        <Text style={{ fontSize: 17, fontWeight: '700', color: Colors.gray800, marginBottom: 12 }}>Loans ({party.loans?.length || 0})</Text>
        {party.loans?.map((loan: any) => {
          const paidC = loan.installments?.filter((i: any) => i.status === 'PAID').length || 0;
          const totalI = loan.installments?.length || 0;
          return (
            <TouchableOpacity key={loan.id} activeOpacity={0.8} onPress={() => navigation.navigate('LoanDetail', { loanId: loan.id })}>
              <Card style={{ marginBottom: Spacing.sm, borderLeftWidth: 3, borderLeftColor: loan.status === 'ACTIVE' ? Colors.success : loan.status === 'OVERDUE' ? Colors.danger : Colors.gray300 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <View>
                    <Text style={{ fontSize: 13, fontFamily: 'monospace', color: Colors.gray500 }}>{loan.loanNumber}</Text>
                    <Currency amount={Number(loan.loanAmount)} size={18} />
                    <Text style={{ fontSize: 12, color: Colors.gray400, marginTop: 4 }}>EMIs: {paidC}/{totalI}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 6 }}>
                    <Badge status={loan.status} />
                    <Badge status={loan.loanType} small />
                    <Text style={{ fontSize: 11, color: Colors.success }}>Paid: ₹{Number(loan.totalPaid).toLocaleString('en-IN')}</Text>
                  </View>
                </View>
                {totalI > 0 && (
                  <View style={{ height: 4, backgroundColor: Colors.gray100, borderRadius: 2, marginTop: 10, overflow: 'hidden' }}>
                    <View style={{ height: 4, backgroundColor: Colors.success, borderRadius: 2, width: `${(paidC / totalI) * 100}%` }} />
                  </View>
                )}
              </Card>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}
