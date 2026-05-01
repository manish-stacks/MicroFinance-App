// src/screens/agent/AgentReportsScreen.tsx
import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { reportsAPI } from '../../api';
import { Card, Button, Badge, Currency, Loading, EmptyState, ScreenHeader } from '../../components';
import { Colors, Spacing, BorderRadius } from '../../theme';
import { format } from 'date-fns';

export default function AgentReportsScreen({ navigation }: any) {
  const [reportType, setReportType] = useState('collection');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const params: any = { type: reportType };
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      const res = await reportsAPI.get(params);
      setData(res.data.data || []);
      setGenerated(true);
    } catch (e: any) {
      Alert.alert('Error', typeof e === 'string' ? e : 'Failed to generate report');
    } finally { setLoading(false); }
  };

  const totalAmt = data.reduce((s, r) => {
    if (reportType === 'collection') return s + Number(r.totalAmount || 0);
    if (reportType === 'overdue') return s + Number(r.amount || 0);
    return s;
  }, 0);

  return (
    <View style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <ScreenHeader title="Reports" subtitle="View your collection reports" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingBottom: 100 }}>

        {/* Report Types */}
        <View style={{ flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.lg }}>
          {[
            { value: 'collection', label: '💰 Collections', color: Colors.success },
            { value: 'overdue', label: '⚠️ Overdue', color: Colors.danger },
          ].map(t => (
            <TouchableOpacity key={t.value} onPress={() => { setReportType(t.value); setGenerated(false); setData([]); }}
              style={{ flex: 1, padding: Spacing.md, borderRadius: BorderRadius.md, borderWidth: 2, alignItems: 'center', backgroundColor: reportType === t.value ? t.color + '15' : Colors.white, borderColor: reportType === t.value ? t.color : Colors.gray200 }}>
              <Text style={{ fontSize: 14, fontWeight: '700', color: reportType === t.value ? t.color : Colors.gray500 }}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Filters */}
        <Card>
          <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.gray800, marginBottom: 12 }}>Filters</Text>
          {reportType === 'collection' && (
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 12, fontWeight: '600', color: Colors.gray500, marginBottom: 6 }}>From Date</Text>
                <TouchableOpacity style={{ padding: 12, borderRadius: BorderRadius.sm, borderWidth: 1, borderColor: Colors.gray200, backgroundColor: Colors.gray50 }}>
                  <Text style={{ fontSize: 14, color: startDate ? Colors.gray800 : Colors.gray400 }}>{startDate || 'Select...'}</Text>
                </TouchableOpacity>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 12, fontWeight: '600', color: Colors.gray500, marginBottom: 6 }}>To Date</Text>
                <TouchableOpacity style={{ padding: 12, borderRadius: BorderRadius.sm, borderWidth: 1, borderColor: Colors.gray200, backgroundColor: Colors.gray50 }}>
                  <Text style={{ fontSize: 14, color: endDate ? Colors.gray800 : Colors.gray400 }}>{endDate || 'Select...'}</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          <Button title={loading ? 'Generating...' : 'Generate Report'} onPress={generate} loading={loading} />
        </Card>

        {/* Results */}
        {generated && (
          <View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md }}>
              <Text style={{ fontSize: 17, fontWeight: '700', color: Colors.gray800 }}>Results ({data.length})</Text>
              {totalAmt > 0 && <Currency amount={totalAmt} color={reportType === 'overdue' ? Colors.danger : Colors.success} size={17} />}
            </View>

            {!data.length ? <EmptyState icon="📊" message="No data found" sub="Try different filters" /> : (
              reportType === 'collection' ? (
                data.map((r: any, i: number) => (
                  <Card key={i} style={{ marginBottom: Spacing.sm }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <View>
                        <Text style={{ fontWeight: '700', color: Colors.gray900 }}>{r.loan?.party?.name}</Text>
                        <Text style={{ fontSize: 12, color: Colors.gray400, marginTop: 2, fontFamily: 'monospace' }}>{r.receiptNumber}</Text>
                        <Text style={{ fontSize: 12, color: Colors.gray500, marginTop: 2 }}>{r.paymentDate ? format(new Date(r.paymentDate), 'dd MMM yyyy') : '—'} • {r.paymentMode}</Text>
                      </View>
                      <Currency amount={Number(r.totalAmount)} color={Colors.success} size={16} />
                    </View>
                  </Card>
                ))
              ) : (
                data.map((r: any, i: number) => {
                  const days = Math.floor((Date.now() - new Date(r.dueDate).getTime()) / 86400000);
                  return (
                    <Card key={i} style={{ marginBottom: Spacing.sm, borderLeftWidth: 3, borderLeftColor: Colors.danger }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        <View>
                          <Text style={{ fontWeight: '700', color: Colors.gray900 }}>{r.loan?.party?.name}</Text>
                          <Text style={{ fontSize: 12, color: Colors.gray400, marginTop: 2 }}>{r.loan?.loanNumber} • EMI #{r.installmentNo}</Text>
                          <Text style={{ fontSize: 12, color: Colors.danger, marginTop: 2, fontWeight: '600' }}>{days} days overdue</Text>
                        </View>
                        <Currency amount={Number(r.amount)} color={Colors.danger} size={16} />
                      </View>
                    </Card>
                  );
                })
              )
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
