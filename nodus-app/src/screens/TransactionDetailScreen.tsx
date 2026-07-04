import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Modal, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getTransactionById, getCategories, updateTransactionCategory, enqueueSyncItem } from '@/lib/database';
import { ScalePressable } from '@/components/ScalePressable';
import { Category, Transaction } from '@/types';
import { extractPixRecipientName, cleanEstablishmentName } from '@/lib/classifier';
import { upsertClassificationRule } from '@/lib/database';

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Math.abs(value));
}
function formatDate(iso: string): string { return iso.split('-').reverse().join('/'); }

export default function TransactionDetailScreen({ route, navigation }: any) {
  const { transactionId } = route.params;
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showLearnModal, setShowLearnModal] = useState(false);
  const [pendingCategory, setPendingCategory] = useState<Category | null>(null);

  useEffect(() => {
    (async () => {
      const [tx, cats] = await Promise.all([getTransactionById(transactionId), getCategories()]);
      setTransaction(tx);
      setCategories(cats);
    })();
  }, [transactionId]);

  const getCleanedEstablishmentName = (): string => {
    if (!transaction) return '';
    const pixMatch = transaction.description.match(/Transferência enviada pelo Pix\s*-\s*([^-]+)\s*-/i);
    if (pixMatch) {
      return pixMatch[1].trim();
    }
    return cleanEstablishmentName(transaction.description);
  };

  const handleReclassify = async (cat: Category) => {
    if (!transaction) return;
    await updateTransactionCategory(transaction.id, cat.id, cat.name);
    await enqueueSyncItem({ id: `sync_${Date.now()}`, entityType: 'transaction', entityId: transaction.id, operation: 'upsert', createdAt: new Date().toISOString() });
    setTransaction({ ...transaction, categoryId: cat.id, categoryName: cat.name, status: 'classified' });
    setPendingCategory(cat);
    setShowModal(false);
    
    // Show learn modal for non-investment category
    if (cat.id !== 'cat_investimentos') {
      setShowLearnModal(true);
    }
  };

  const handleSaveRule = async () => {
    if (!transaction || !pendingCategory) return;
    const recipient = getCleanedEstablishmentName();
    if (!recipient) return;
    const ruleId = `rule_${Date.now()}`;
    await upsertClassificationRule({
      id: ruleId,
      recipientName: recipient,
      categoryId: pendingCategory.id,
      categoryName: pendingCategory.name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      synced: false
    });
    
    // Enqueue sync item for the classificationRule
    await enqueueSyncItem({
      id: `sync_${ruleId}`,
      entityType: 'classificationRule',
      entityId: ruleId,
      operation: 'upsert',
      createdAt: new Date().toISOString()
    });

    setShowLearnModal(false);
    Alert.alert('Regra salva!', `Futuras transações de "${recipient}" serão classificadas como ${pendingCategory.name}.`);
  };

  if (!transaction) return <View style={styles.container}><Text style={{ color: '#FFF', margin: 20 }}>Carregando...</Text></View>;

  const currentCat = categories.find(c => c.id === transaction.categoryId);

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.value} numberOfLines={1}>
          {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.value)}
        </Text>
        <Text style={styles.date}>{formatDate(transaction.date)}</Text>
        <Text style={styles.description}>{transaction.description}</Text>

        <View style={styles.row}>
          <Text style={styles.rowLabel}>Categoria</Text>
          <View style={[styles.catBadge, { backgroundColor: (currentCat?.color ?? '#94A3B8') + '30' }]}>
            <Text style={[styles.catBadgeText, { color: currentCat?.color ?? '#94A3B8' }]}>{transaction.categoryName}</Text>
          </View>
        </View>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Tipo</Text>
          <Text style={styles.rowValue}>
            {transaction.isInvestment ? '📈 Investimento' : transaction.type === 'income' ? '📥 Entrada' : '📤 Saída'}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Status</Text>
          <Text style={[styles.rowValue, { color: transaction.status === 'classified' ? '#22C55E' : '#F59E0B' }]}>
            {transaction.status === 'classified' ? '✅ Classificado' : '⚠️ Pendente'}
          </Text>
        </View>

        <ScalePressable style={styles.reclassifyBtn} onPress={() => setShowModal(true)}>
          <Text style={styles.reclassifyText}>Reclassificar</Text>
        </ScalePressable>
      </View>

      {/* Category modal */}
      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Escolher categoria</Text>
            <FlatList
              data={categories.filter(c => c.id !== 'cat_investimentos')}
              keyExtractor={c => c.id}
              renderItem={({ item }) => (
                <ScalePressable style={styles.catItem} onPress={() => handleReclassify(item)}>
                  <View style={[styles.dot, { backgroundColor: item.color }]} />
                  <Text style={styles.catName}>{item.name}</Text>
                </ScalePressable>
              )}
            />
            <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowModal(false)}>
              <Text style={styles.cancelText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Learn modal */}
      <Modal visible={showLearnModal} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.learnModal}>
            <Text style={styles.modalTitle}>💡 Salvar regra?</Text>
            {pendingCategory && (
              <Text style={styles.learnText}>
                Futuras transações de{'\n'}
                <Text style={styles.bold}>{getCleanedEstablishmentName()}</Text>
                {'\n'}serão classificadas como{'\n'}
                <Text style={[styles.bold, { color: pendingCategory.color }]}>{pendingCategory.name}</Text>
              </Text>
            )}
            <ScalePressable style={styles.saveBtn} onPress={handleSaveRule}>
               <Text style={styles.saveBtnText}>Sim, salvar</Text>
            </ScalePressable>
            <TouchableOpacity style={styles.skipBtn} onPress={() => setShowLearnModal(false)}>
              <Text style={styles.skipText}>Não, só essa vez</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  card: { margin: 16, backgroundColor: '#1E293B', borderRadius: 20, padding: 20 },
  value: { fontSize: 32, fontWeight: '900', color: '#F1F5F9', marginBottom: 4 },
  date: { fontSize: 13, color: '#64748B', marginBottom: 12 },
  description: { fontSize: 14, color: '#94A3B8', lineHeight: 20, marginBottom: 20, borderTopWidth: 1, borderTopColor: '#0F172A', paddingTop: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#0F172A' },
  rowLabel: { fontSize: 13, color: '#64748B' },
  rowValue: { fontSize: 13, color: '#F1F5F9', fontWeight: '600' },
  catBadge: { borderRadius: 8, paddingHorizontal: 12, paddingVertical: 4 },
  catBadgeText: { fontSize: 13, fontWeight: '700' },
  reclassifyBtn: { marginTop: 20, backgroundColor: '#6366F120', borderWidth: 1, borderColor: '#6366F1', borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  reclassifyText: { color: '#A5B4FC', fontSize: 15, fontWeight: '700' },
  overlay: { flex: 1, backgroundColor: '#00000080', justifyContent: 'flex-end' },
  modal: { backgroundColor: '#1E293B', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, maxHeight: '75%' },
  modalTitle: { fontSize: 18, fontWeight: '800', color: '#F1F5F9', marginBottom: 16, textAlign: 'center' },
  catItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#0F172A', gap: 12 },
  dot: { width: 14, height: 14, borderRadius: 7 },
  catName: { fontSize: 15, color: '#F1F5F9' },
  cancelBtn: { marginTop: 16, alignItems: 'center', paddingVertical: 14 },
  cancelText: { color: '#64748B', fontSize: 15 },
  learnModal: { backgroundColor: '#1E293B', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 28, alignItems: 'center' },
  learnText: { fontSize: 15, color: '#94A3B8', textAlign: 'center', lineHeight: 24, marginBottom: 24 },
  bold: { fontWeight: '800', color: '#A5B4FC' },
  saveBtn: { backgroundColor: '#6366F1', borderRadius: 12, paddingVertical: 14, paddingHorizontal: 32, width: '100%', alignItems: 'center', marginBottom: 12 },
  saveBtnText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  skipBtn: { paddingVertical: 12 },
  skipText: { color: '#64748B', fontSize: 14 },
});
