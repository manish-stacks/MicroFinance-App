// src/navigation/index.tsx
import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { View, Text, ActivityIndicator } from 'react-native';

import { useAuthStore } from '../store/authStore';
import { Colors } from '../theme';

// Auth
import LoginScreen from '../screens/auth/LoginScreen';

// Agent Screens
import AgentDashboard from '../screens/agent/AgentDashboard';
import CollectPaymentScreen from '../screens/agent/CollectPaymentScreen';
import CollectionSheetScreen from '../screens/agent/CollectionSheetScreen';
import AgentPartiesScreen from '../screens/agent/AgentPartiesScreen';
import AgentLoansScreen from '../screens/agent/AgentLoansScreen';

// User Screens
import UserDashboard from '../screens/user/UserDashboard';
import UserLoansScreen from '../screens/user/UserLoansScreen';

// Shared Screens
import PartyDetailScreen from '../screens/shared/PartyDetailScreen';
import LoanDetailScreen from '../screens/shared/LoanDetailScreen';
import PaymentHistoryScreen from '../screens/shared/PaymentHistoryScreen';
import ProfileScreen from '../screens/shared/ProfileScreen';
import ReceiptScreen from '../screens/shared/ReceiptScreen';
import WebDocScreen from '../screens/shared/WebDocScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const TAB_ICON: Record<string, { active: string; inactive: string }> = {
  AgentDashboard: { active: 'home', inactive: 'home-outline' },
  CollectionSheet: { active: 'list', inactive: 'list-outline' },
  AgentParties: { active: 'people', inactive: 'people-outline' },
  AgentLoans: { active: 'document-text', inactive: 'document-text-outline' },
  PaymentHistory: { active: 'card', inactive: 'card-outline' },
  UserDashboard: { active: 'home', inactive: 'home-outline' },
  UserLoans: { active: 'document-text', inactive: 'document-text-outline' },
  Profile: { active: 'person', inactive: 'person-outline' },
};

// ─── Agent Tab Navigator ──────────────────────────────────────────────────────
function AgentTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.gray400,
        tabBarStyle: {
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
          backgroundColor: Colors.white,
          borderTopColor: Colors.gray100,
          elevation: 12,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.08,
          shadowRadius: 8,
        },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600', marginTop: 2 },
        tabBarIcon: ({ focused, color, size }) => {
          const icons = TAB_ICON[route.name];
          return <Ionicons name={(focused ? icons?.active : icons?.inactive) as any || 'circle'} size={22} color={color} />;
        },
      })}
    >
      <Tab.Screen name="AgentDashboard" component={AgentDashboard} options={{ tabBarLabel: 'Home' }} />
      <Tab.Screen name="CollectionSheet" component={CollectionSheetScreen} options={{ tabBarLabel: 'Collection' }} />
      <Tab.Screen name="AgentParties" component={AgentPartiesScreen} options={{ tabBarLabel: 'Parties' }} />
      <Tab.Screen name="AgentLoans" component={AgentLoansScreen} options={{ tabBarLabel: 'Loans' }} />
      <Tab.Screen name="PaymentHistory" component={PaymentHistoryScreen} options={{ tabBarLabel: 'Payments' }} />
    </Tab.Navigator>
  );
}

// ─── User Tab Navigator ───────────────────────────────────────────────────────
function UserTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.gray400,
        tabBarStyle: {
          height: 62, paddingBottom: 8, paddingTop: 6,
          backgroundColor: Colors.white, borderTopColor: Colors.gray100,
          elevation: 12, shadowColor: '#000', shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.08, shadowRadius: 8,
        },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600', marginTop: 2 },
        tabBarIcon: ({ focused, color }) => {
          const icons = TAB_ICON[route.name];
          return <Ionicons name={(focused ? icons?.active : icons?.inactive) as any || 'circle'} size={22} color={color} />;
        },
      })}
    >
      <Tab.Screen name="UserDashboard" component={UserDashboard} options={{ tabBarLabel: 'Home' }} />
      <Tab.Screen name="UserLoans" component={UserLoansScreen} options={{ tabBarLabel: 'My Loans' }} />
      <Tab.Screen name="PaymentHistory" component={PaymentHistoryScreen} options={{ tabBarLabel: 'Payments' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: 'Profile' }} />
    </Tab.Navigator>
  );
}

// ─── Root Navigator ───────────────────────────────────────────────────────────
function AuthenticatedStack({ role }: { role: string }) {
  const isAgent = role === 'AGENT';
  const isUser = role === 'USER';
  const HomeTabs = isAgent ? AgentTabs : UserTabs;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeTabs" component={HomeTabs} />
      {/* Shared screens accessible from all tabs */}
      <Stack.Screen name="CollectPayment" component={CollectPaymentScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="PartyDetail" component={PartyDetailScreen} />
      <Stack.Screen name="LoanDetail" component={LoanDetailScreen} />
      <Stack.Screen name="Receipt" component={ReceiptScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="WebDoc" component={WebDocScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      {/* Agent only */}
      {isAgent && <Stack.Screen name="CollectionSheet" component={CollectionSheetScreen} />}
      {isAgent && <Stack.Screen name="AgentParties" component={AgentPartiesScreen} />}
    </Stack.Navigator>
  );
}

export default function RootNavigation() {
  const { isAuthenticated, isLoading, user, loadFromStorage } = useAuthStore();

  useEffect(() => { loadFromStorage(); }, []);

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primary }}>
        <Text style={{ fontSize: 28, fontWeight: '800', color: Colors.white, marginBottom: 8 }}>🏦</Text>
        <Text style={{ fontSize: 20, fontWeight: '800', color: Colors.white }}>MicroFinance Pro</Text>
        <ActivityIndicator color={Colors.white} style={{ marginTop: 24 }} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : (
          <Stack.Screen name="App">
            {() => <AuthenticatedStack role={user?.role || 'USER'} />}
          </Stack.Screen>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
