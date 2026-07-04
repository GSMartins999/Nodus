import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as DocumentPicker from 'expo-document-picker';
import { useImportedMonths } from '@/hooks/useDatabase';
import { ScalePressable } from '@/components/ScalePressable';
import { ImportCSVUseCase } from '@/domain/usecases/ImportCSVUseCase';
import { ClassifyTransactionUseCase } from '@/domain/usecases/ClassifyTransactionUseCase';
import { TransactionRepository } from '@/domain/repositories/TransactionRepository';
import { useAuth } from '@/store/AuthContext';
import { MaterialIcons } from '@expo/vector-icons';
import { parseNubankCSV } from '@/lib/nubank-parser';

// We get the dependencies registered in context/factory or global registry.
// Since nodus-app uses global singleton database, we import from there.
import { sqliteRepository } from '@/lib/database';

const classifier = new ClassifyTransactionUseCase();
const importCSVUseCase = new ImportCSVUseCase(
  sqliteRepository as TransactionRepository,
  classifier
);

function formatMonthLabel(monthStr: string): string {
  const parts = monthStr.split('-');
  if (parts.length !== 2) return monthStr;
  const months = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];
  const idx = parseInt(parts[1], 10) - 1;
  return `${months[idx] ?? ''} ${parts[0]}`;
}

export default function ImportScreen({ navigation }: any) {
  const { user } = useAuth();
  const { months, loading, refresh } = useImportedMonths();
  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState('');

  const handleImport = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'text/comma-separated-values',
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const asset = result.assets[0];
      if (!asset) return;

      setImporting(true);
      setProgress('Lendo arquivo...');

      // Read local file uri using fetch as it is safe and works on Android Scoped Storage
      const response = await fetch(asset.uri);
      const content = await response.text();

      // Extract month to check duplicate using our official robust parser
      const parsed = parseNubankCSV(content);
      if (parsed.error || !parsed.month) {
        throw new Error(parsed.error ?? 'Não foi possível identificar o período (mês) do extrato.');
      }
      const targetMonth = parsed.month;

      const alreadyImported = await sqliteRepository.isMonthImported(targetMonth);
      if (alreadyImported) {
        setImporting(false);
        setProgress('');
        Alert.alert(
          'Substituir Importação',
          `Já existe um extrato importado para ${formatMonthLabel(targetMonth)}. Deseja substituir os dados existentes?`,
          [
            { text: 'Cancelar', style: 'cancel' },
            {
              text: 'Substituir',
              onPress: async () => {
                setImporting(true);
                setProgress('Importando e classificando...');
                await processImport(content, asset.name);
              },
            },
          ]
        );
        return;
      }

      await processImport(content, asset.name);
    } catch (e: any) {
      Alert.alert('Erro', e?.message ?? 'Não foi possível importar o arquivo.');
      setImporting(false);
    }
  };

  const processImport = async (csvContent: string, fileName: string) => {
    try {
      setProgress('Processando e classificando transações...');
      const res = await importCSVUseCase.execute(csvContent, fileName, true);

      setProgress('Enfileirando sincronização...');
      const txs = await sqliteRepository.getByMonth(res.month);
      for (const tx of txs) {
        await sqliteRepository.enqueue({
          id: `sync_${tx.id}`,
          entityType: 'transaction',
          entityId: tx.id,
          operation: 'upsert',
          createdAt: new Date().toISOString(),
        });
      }

      await refresh();
      Alert.alert(
        '✅ Importação concluída',
        `${res.importedCount} transações importadas de ${formatMonthLabel(res.month)}.\n${res.pendingReviewCount > 0 ? `⚠️ ${res.pendingReviewCount} transaç${res.pendingReviewCount === 1 ? 'ão' : 'ões'} precisam de classificação manual.` : '🎉 Todas classificadas automaticamente!'}`,
      );
    } catch (e: any) {
      Alert.alert('Erro', e?.message ?? 'Falha ao processar arquivo.');
    } finally {
      setImporting(false);
      setProgress('');
    }
  };

  const handleDeleteMonth = async (month: string) => {
    Alert.alert(
      '⚠️ Excluir Importação',
      `Tem certeza que deseja excluir todas as transações de ${formatMonthLabel(month)}? Esta ação não pode ser desfeita.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              setImporting(true);
              setProgress('Excluindo transações...');
              await sqliteRepository.deleteByMonth(month);
              await refresh();
              Alert.alert('Sucesso', 'Importação excluída com sucesso.');
            } catch (e: any) {
              Alert.alert('Erro', e?.message ?? 'Falha ao excluir importação.');
            } finally {
              setImporting(false);
              setProgress('');
            }
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Top App Bar */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity activeOpacity={0.7} style={styles.menuBtn}>
            <MaterialIcons name="menu" size={24} color="#c0c1ff" />
          </TouchableOpacity>
          <Text style={styles.title}>Importar Extrato</Text>
        </View>
      </View>

      <FlatList
        data={months}
        keyExtractor={m => m.month}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            {/* Dashed Import Upload Card */}
            <ScalePressable
              style={[styles.importCard, importing && styles.importCardDisabled]}
              onPress={handleImport}
              disabled={importing}
            >
              {importing ? (
                <View style={styles.progressContainer}>
                  <ActivityIndicator color="#6366F1" size="large" />
                  <Text style={styles.importCardProgress}>{progress}</Text>
                </View>
              ) : (
                <View style={styles.importCardContent}>
                  <View style={styles.iconTrayWrapper}>
                    <MaterialIcons name="cloud-download" size={32} color="#22C55E" />
                  </View>
                  <Text style={styles.importCardTitle}>Selecionar CSV do Nubank</Text>
                  <Text style={styles.importCardSub}>
                    Toque para procurar o arquivo no dispositivo
                  </Text>
                </View>
              )}
            </ScalePressable>

            {/* History Title with Total Files Badge */}
            <View style={styles.historyTitleRow}>
              <Text style={styles.historyTitle}>Histórico de Importações</Text>
              <View style={styles.badgeContainer}>
                <Text style={styles.badgeText}>{months.length} Arquivos Totais</Text>
              </View>
            </View>
          </>
        }
        renderItem={({ item }) => (
          <View style={styles.historyCard}>
            <View style={styles.docIconWrapper}>
              <MaterialIcons name="description" size={22} color="#dae2fd" />
            </View>
            <View style={styles.historyCardMiddle}>
              <Text style={styles.historyMonth}>{formatMonthLabel(item.month)}</Text>
              <Text style={styles.historyFile} numberOfLines={1}>{item.fileName}</Text>
              <Text style={styles.historyCount}>{item.transactionCount} transações</Text>
            </View>
            <ScalePressable onPress={() => handleDeleteMonth(item.month)} style={styles.deleteBtn}>
              <MaterialIcons name="delete" size={20} color="#ffb4ab" />
            </ScalePressable>
          </View>
        )}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Nenhuma importação realizada ainda.</Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b1326', // bg-surface-dim
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  menuBtn: {
    padding: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  profileAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#464554',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 32,
  },
  importCard: {
    backgroundColor: '#171f33', // surface-container
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#6366F1', // primary outline
    borderStyle: 'dashed',
    gap: 12,
    marginBottom: 28,
  },
  importCardDisabled: {
    opacity: 0.7,
  },
  progressContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  importCardContent: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    width: '100%',
  },
  iconTrayWrapper: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(34, 197, 94, 0.15)', // light green circle bg
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconTrayEmoji: {
    fontSize: 24,
    color: '#22C55E', // green icon
  },
  importCardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  importCardSub: {
    fontSize: 12,
    color: '#908fa0', // outline
    textAlign: 'center',
    lineHeight: 18,
  },
  importCardProgress: {
    fontSize: 13,
    color: '#94A3B8',
    textAlign: 'center',
  },
  historyTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  historyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  badgeContainer: {
    backgroundColor: '#1E293B',
    borderColor: '#334155',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  badgeText: {
    color: '#908fa0',
    fontSize: 10,
    fontWeight: '700',
  },
  historyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#171f33',
    borderColor: '#334155',
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    gap: 16,
  },
  docIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#2d3449',
    alignItems: 'center',
    justifyContent: 'center',
  },
  docIconEmoji: {
    fontSize: 18,
  },
  historyCardMiddle: {
    flex: 1,
    gap: 2,
  },
  historyMonth: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  historyFile: {
    fontSize: 11,
    color: '#908fa0',
  },
  historyCount: {
    fontSize: 12,
    color: '#908fa0',
    marginTop: 2,
  },
  deleteBtn: {
    padding: 8,
  },
  deleteBtnText: {
    fontSize: 18,
    color: '#ffb4ab', // red/pink trash icon
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    color: '#908fa0',
    fontSize: 13,
  },
});
