// src/screens/shared/ReceiptScreen.tsx
import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { paymentsAPI } from '../../api';
import { ScreenHeader } from '../../components';
import { Colors } from '../../theme';

export default function ReceiptScreen({ navigation, route }: any) {
  const { paymentId } = route.params;
  const url = paymentsAPI.receiptUrl(paymentId);

  return (
    <View style={{ flex: 1, backgroundColor: Colors.white }}>
      <ScreenHeader title="Payment Receipt" onBack={() => navigation.goBack()} />
      <WebView
        source={{ uri: url }}
        startInLoadingState
        renderLoading={() => <ActivityIndicator size="large" color={Colors.primary} style={{ flex: 1, marginTop: 40 }} />}
      />
    </View>
  );
}
