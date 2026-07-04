import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  ActivityIndicator, 
  Alert 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/store/AuthContext';
import { syncToFirebase, subscribeSyncStatus } from '@/lib/sync';

export default function SettingsScreen({ navigation }: any) {
  const { user, signOut } = useAuth();
  const [syncStatus, setSyncStatus] = useState('idle');
  const [lastSync, setLastSync] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribeSyncStatus((s) => {
      setSyncStatus(s);
      if (s === 'done') setLastSync(new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }));
    });
    return unsub;
  }, []);

  const handleManualSync = async () => {
    if (!user) return;
    try {
      await syncToFirebase(user.uid);
      Alert.alert('Sucesso', 'Sincronização realizada com sucesso!');
    } catch (e: any) {
      Alert.alert('Erro', e?.message ?? 'Falha ao sincronizar.');
    }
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
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Title Header */}
        <View style={styles.titleHeader}>
          <Text style={styles.title}>Configurações</Text>
          <Text style={styles.subtitle}>Gerencie suas preferências e conta</Text>
        </View>

        {/* Settings Glass Card */}
        <View style={styles.glassCard}>
          {/* Item 1: Categorias */}
          <TouchableOpacity 
            style={styles.rowItem} 
            activeOpacity={0.7}
            onPress={() => navigation.navigate('Categories')}
          >
            <View style={styles.rowLeft}>
              <View style={styles.iconWrapper}>
                <Text style={styles.rowEmoji}>📦</Text>
              </View>
              <View>
                <Text style={styles.rowTitle}>Categorias</Text>
                <Text style={styles.rowSubtitle}>Gerenciar categorias personalizadas</Text>
              </View>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>

          {/* Item 2: Regras */}
          <TouchableOpacity 
            style={styles.rowItem} 
            activeOpacity={0.7}
            onPress={() => navigation.navigate('Rules')}
          >
            <View style={styles.rowLeft}>
              <View style={styles.iconWrapper}>
                <Text style={styles.rowEmoji}>🏷️</Text>
              </View>
              <View>
                <Text style={styles.rowTitle}>Regras de Classificação</Text>
                <Text style={styles.rowSubtitle}>Visualizar regras aprendidas</Text>
              </View>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>

          {/* Item 3: Minha Conta (Header) */}
          <View style={styles.accountHeader}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconWrapper, styles.iconAccount]}>
                <Text style={styles.rowEmoji}>👤</Text>
              </View>
              <View>
                <Text style={styles.rowTitle}>Minha Conta</Text>
                <Text style={styles.rowSubtitle}>Detalhes e Sincronização</Text>
              </View>
            </View>
          </View>

          {/* Minha Conta Details (Sub-view) */}
          <View style={styles.accountDetails}>
            <View style={styles.detailGroup}>
              <Text style={styles.detailLabel}>Nome de Exibição</Text>
              <Text style={styles.detailValue}>{user?.displayName || 'Nodus User'}</Text>
            </View>

            <View style={styles.detailGroup}>
              <Text style={styles.detailLabel}>E-mail</Text>
              <Text style={styles.detailValue}>{user?.email || 'usuario@nodus.finance'}</Text>
            </View>

            <View style={styles.detailGroup}>
              <Text style={styles.detailLabel}>Status de Sincronização</Text>
              <View style={styles.syncStatusRow}>
                {syncStatus === 'syncing' ? (
                  <ActivityIndicator size={12} color="#A5B4FC" />
                ) : (
                  <View style={[styles.syncDot, { backgroundColor: syncStatus === 'error' ? '#EF4444' : '#10B981' }]} />
                )}
                <Text style={[styles.syncStatusText, syncStatus === 'error' && { color: '#EF4444' }]}>
                  {syncStatus === 'syncing' 
                    ? 'Sincronizando...' 
                    : syncStatus === 'error' 
                      ? 'Erro ao sincronizar' 
                      : lastSync 
                        ? `Atualizado às ${lastSync}` 
                        : 'Sincronizado'}
                </Text>
              </View>
            </View>

            <TouchableOpacity 
              style={styles.syncBtn} 
              activeOpacity={0.8}
              onPress={handleManualSync}
              disabled={syncStatus === 'syncing'}
            >
              {syncStatus === 'syncing' ? (
                <ActivityIndicator color="#6366F1" size="small" />
              ) : (
                <Text style={styles.syncBtnText}>Sincronizar Agora</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Danger Zone */}
        <View style={styles.dangerZone}>
          <TouchableOpacity 
            style={styles.signOutBtn} 
            activeOpacity={0.8}
            onPress={handleSignOut}
          >
            <Text style={styles.signOutText}>Sair da Conta</Text>
          </TouchableOpacity>
          <Text style={styles.versionText}>Versão 1.0.0 • Nodus Intelligence</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b1326', // Deep background
  },
  scroll: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 40,
  },
  titleHeader: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#dae2fd',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#c7c4d7',
  },
  glassCard: {
    backgroundColor: 'rgba(30, 41, 59, 0.7)', // glass-card
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#334155',
    overflow: 'hidden',
    marginBottom: 24,
  },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flex: 1,
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#2d3449', // surface-variant
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconAccount: {
    backgroundColor: '#334282', // secondary-container
  },
  rowEmoji: {
    fontSize: 18,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#dae2fd',
  },
  rowSubtitle: {
    fontSize: 12,
    color: '#c7c4d7', // on-surface-variant
    marginTop: 2,
  },
  chevron: {
    fontSize: 20,
    color: '#908fa0', // outline
  },
  accountHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  accountDetails: {
    padding: 16,
    backgroundColor: 'rgba(19, 27, 46, 0.3)', // surface-container-low/30
    gap: 16,
  },
  detailGroup: {
    gap: 4,
  },
  detailLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#908fa0', // outline
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  detailValue: {
    fontSize: 16,
    color: '#dae2fd',
  },
  syncStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  syncDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  syncStatusText: {
    fontSize: 14,
    color: '#10B981',
    fontWeight: '500',
  },
  syncBtn: {
    borderColor: '#6366F1', // primary
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  syncBtnText: {
    color: '#6366F1',
    fontWeight: '600',
    fontSize: 14,
  },
  dangerZone: {
    marginBottom: 24,
    gap: 16,
  },
  signOutBtn: {
    backgroundColor: 'rgba(147, 0, 10, 0.1)', // error-container/10
    borderColor: '#ffb4ab', // error
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  signOutText: {
    color: '#ffb4ab',
    fontWeight: '600',
    fontSize: 15,
  },
  versionText: {
    textAlign: 'center',
    fontSize: 11,
    color: '#464554', // outline-variant
  },
});
