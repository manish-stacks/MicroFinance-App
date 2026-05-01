// src/screens/agent/AgentPartiesScreen.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { partiesAPI } from '../../api';
import { Card, Badge, Loading, EmptyState, ScreenHeader } from '../../components';
import { Colors, Spacing, BorderRadius } from '../../theme';

export default function AgentPartiesScreen({ navigation }: any) {
  const [parties, setParties] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (reset = false) => {
    const pg = reset ? 1 : page;
    try {
      const res = await partiesAPI.list({ search, page: pg, limit: 15 });
      if (reset || pg === 1) setParties(res.data.parties);
      else setParties(p => [...p, ...res.data.parties]);
      setTotal(res.data.total);
      if (reset) setPage(1);
    } catch (e) { console.error(e); } finally { setLoading(false); setRefreshing(false); }
  }, [page, search]);

  useEffect(() => { load(true); }, [search]);

  return (
    <View style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <ScreenHeader title="My Parties" subtitle={`${total} customers`} onBack={() => navigation.goBack()} />
      <View style={{ backgroundColor: Colors.white, padding: Spacing.lg, borderBottomWidth: 1, borderBottomColor: Colors.gray100 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.gray50, borderRadius: BorderRadius.md, paddingHorizontal: 12, borderWidth: 1, borderColor: Colors.gray200 }}>
          <Ionicons name="search-outline" size={18} color={Colors.gray400} />
          <TextInput value={search} onChangeText={setSearch} placeholder="Search name, mobile, ID..." placeholderTextColor={Colors.gray400}
            style={{ flex: 1, padding: 12, fontSize: 14, color: Colors.gray800 }} />
        </View>
      </View>
      {loading && page === 1 ? <Loading fullScreen /> : (
        <FlatList data={parties} keyExtractor={i => i.id} contentContainerStyle={{ padding: Spacing.lg, paddingBottom: 100 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(true); }} tintColor={Colors.primary} />}
          onEndReached={() => { if (parties.length < total) { setPage(p => p + 1); load(); } }}
          onEndReachedThreshold={0.3}
          ListEmptyComponent={<EmptyState icon="👥" message="No parties found" />}
          renderItem={({ item: p }) => (
            <TouchableOpacity activeOpacity={0.8} onPress={() => navigation.navigate('PartyDetail', { partyId: p.id })}>
              <Card style={{ marginBottom: Spacing.sm }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, gap: 12 }}>
                    <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.primaryBg, alignItems: 'center', justifyContent: 'center' }}>
                      <Text style={{ fontSize: 18, fontWeight: '700', color: Colors.primary }}>{p.name.charAt(0)}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.gray900 }}>{p.name}</Text>
                      <Text style={{ fontSize: 12, color: Colors.gray500, marginTop: 2 }}>{p.mobile1} • {p.customerId}</Text>
                      <View style={{ flexDirection: 'row', gap: 4, marginTop: 4 }}>
                        {p.loans?.slice(0, 2).map((l: any) => <Badge key={l.id} status={l.status} small />)}
                      </View>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={Colors.gray300} />
                </View>
              </Card>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}
