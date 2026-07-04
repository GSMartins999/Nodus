import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View, Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import NetInfo from '@react-native-community/netinfo';

import { initializeDatabase } from '@/lib/database';
import { AuthProvider, useAuth } from '@/store/AuthContext';
import AppNavigator from '@/navigation/AppNavigator';
import { syncToFirebase } from '@/lib/sync';

function AppContent() {
  const { user, loading } = useAuth();

  // Auto-sync when network is restored (only fires when DB is guaranteed ready)
  useEffect(() => {
    if (!user) return;
    const unsubscribe = NetInfo.addEventListener(state => {
      if (state.isConnected && state.isInternetReachable) {
        syncToFirebase(user.uid).catch(console.warn);
      }
    });
    return unsubscribe;
  }, [user]);

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0F172A', alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <AppNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  const [dbReady, setDbReady] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  useEffect(() => {
    initializeDatabase()
      .then(() => setDbReady(true))
      .catch(err => {
        console.error('Database initialization failed:', err);
        setDbError(err?.message ?? 'Falha ao inicializar banco de dados.');
      });
  }, []);

  if (dbError) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0F172A', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Text style={{ color: '#EF4444', fontSize: 16, textAlign: 'center', marginBottom: 8 }}>⚠️ Erro ao iniciar</Text>
        <Text style={{ color: '#94A3B8', fontSize: 13, textAlign: 'center' }}>{dbError}</Text>
      </View>
    );
  }

  if (!dbReady) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0F172A', alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="light" />
        <AppContent />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
