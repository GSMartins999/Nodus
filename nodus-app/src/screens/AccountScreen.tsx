import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/store/AuthContext';
import { syncToFirebase, syncFromFirebase, subscribeSyncStatus } from '@/lib/sync';

export default function AccountScreen({ navigation }: any) {
  const { user, signOut } = useAuth();
  const [syncStatus, setSyncStatus] = useState('idle');
  const [lastSync, setLastSync] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribeSyncStatus((s) => {
      setSyncStatus(s);
      if (s === 'done') setLastSync(new Date().toLocaleString('pt-BR'));
    });
    return unsub;
  }, []);

  const handleManualSync = async () => {
    if (!user) return;
    await syncToFirebase(user.uid);
  };

  const handleSignOut = () => {
    Alert.alert('Sair', 'Deseja sair da sua conta? Os dados locais serão mantidos.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: async () => {
        await signOut();
      }},
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Profile */}
      <View style={styles.profile}>
        {user?.photoURL ? (
          <Image source={{ uri: user.photoURL }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarInitial}>{user?.displayName?.[0] ?? '?'}</Text>
          </View>
        )}
        <Text style={styles.name}>{user?.displayName ?? 'Usuário'}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      {/* Sync status */}
      <View style={styles.syncCard}>
        <View style={styles.syncRow}>
          <Text style={styles.syncLabel}>Status da sincronização</Text>
          {syncStatus === 'syncing' ? (
            <ActivityIndicator size={14} color="#A5B4FC" />
          ) : (
            <View style={[styles.syncDot, { backgroundColor: syncStatus === 'error' ? '#EF4444' : '#22C55E' }]} />
          )}
        </View>
        <Text style={styles.syncStatusText}>
          {syncStatus === 'syncing' ? 'Sincronizando...' : syncStatus === 'error' ? 'Erro na sincronização' : 'Online'}
        </Text>
        {lastSync && <Text style={styles.lastSync}>Última sync: {lastSync}</Text>}
        <TouchableOpacity style={styles.syncBtn} onPress={handleManualSync} disabled={syncStatus === 'syncing'}>
          <Text style={styles.syncBtnText}>🔄 Sincronizar agora</Text>
        </TouchableOpacity>
      </View>

      {/* Sign out */}
      <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut}>
        <Text style={styles.signOutText}>Sair da conta</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A', padding: 20 },
  profile: { alignItems: 'center', backgroundColor: '#1E293B', borderRadius: 20, padding: 24, marginBottom: 16 },
  avatar: { width: 72, height: 72, borderRadius: 36, marginBottom: 12 },
  avatarPlaceholder: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#6366F1', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  avatarInitial: { fontSize: 28, fontWeight: '900', color: '#FFF' },
  name: { fontSize: 20, fontWeight: '800', color: '#F1F5F9', marginBottom: 4 },
  email: { fontSize: 14, color: '#64748B' },
  syncCard: { backgroundColor: '#1E293B', borderRadius: 16, padding: 16, marginBottom: 16 },
  syncRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  syncLabel: { fontSize: 13, fontWeight: '700', color: '#94A3B8' },
  syncDot: { width: 10, height: 10, borderRadius: 5 },
  syncStatusText: { fontSize: 14, color: '#F1F5F9', marginBottom: 4 },
  lastSync: { fontSize: 12, color: '#475569', marginBottom: 12 },
  syncBtn: { backgroundColor: '#6366F120', borderWidth: 1, borderColor: '#6366F1', borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  syncBtnText: { color: '#A5B4FC', fontSize: 14, fontWeight: '700' },
  signOutBtn: { backgroundColor: '#EF444420', borderWidth: 1, borderColor: '#EF4444', borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  signOutText: { color: '#EF4444', fontSize: 15, fontWeight: '700' },
});
