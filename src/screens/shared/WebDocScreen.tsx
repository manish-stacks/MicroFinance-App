// src/screens/shared/WebDocScreen.tsx
import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { ScreenHeader } from '../../components';
import { Colors } from '../../theme';

export default function WebDocScreen({ navigation, route }: any) {
  const { url, title } = route.params;
  return (
    <View style={{ flex: 1 }}>
      <ScreenHeader title={title || 'Document'} onBack={() => navigation.goBack()} />
      <WebView
        source={{ uri: url }}
        startInLoadingState
        renderLoading={() => <ActivityIndicator size="large" color={Colors.primary} style={{ flex: 1, marginTop: 40 }} />}
      />
    </View>
  );
}
