import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useClassificationRules, useCategories } from '@/hooks/useDatabase';
import { deleteClassificationRule, updateClassificationRule, enqueueSyncItem } from '@/lib/database';

export default function RulesScreen() {
  const { rules, refresh } = useClassificationRules();
  const { categories } = useCategories();

  const handleDelete = async (id: string, name: string) => {
    Alert.alert('Excluir regra', `Remover a regra para "${name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: async () => {
        await deleteClassificationRule(id);
        await refresh();
      }},
    ]);
  };

  return (
    <View style={styles.container}>
      {rules.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>🧠</Text>
          <Text style={styles.emptyTitle}>Nenhuma regra salva</Text>
          <Text style={styles.emptySubtitle}>As regras aparecem aqui quando você classifica transações e confirma "Salvar regra".</Text>
        </View>
      ) : (
        <FlatList
          data={rules}
          keyExtractor={r => r.id}
          renderItem={({ item }) => {
            const cat = categories.find(c => c.id === item.categoryId);
            return (
              <View style={styles.item}>
                <View style={styles.itemLeft}>
                  <Text style={styles.recipientName}>{item.recipientName}</Text>
                  <View style={[styles.catBadge, { backgroundColor: (cat?.color ?? '#94A3B8') + '30' }]}>
                    <Text style={[styles.catBadgeText, { color: cat?.color ?? '#94A3B8' }]}>{item.categoryName}</Text>
                  </View>
                </View>
                <TouchableOpacity onPress={() => handleDelete(item.id, item.recipientName)} style={styles.deleteBtn}>
                  <Text style={styles.deleteText}>Excluir</Text>
                </TouchableOpacity>
              </View>
            );
          }}
          ListHeaderComponent={
            <Text style={styles.header}>Futuros Pix para esses destinatários serão classificados automaticamente.</Text>
          }
          contentContainerStyle={{ paddingBottom: 40 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  header: { margin: 16, fontSize: 13, color: '#64748B', lineHeight: 18 },
  item: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: '#1E293B' },
  itemLeft: { flex: 1, gap: 6 },
  recipientName: { fontSize: 14, fontWeight: '700', color: '#F1F5F9' },
  catBadge: { alignSelf: 'flex-start', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 3 },
  catBadgeText: { fontSize: 12, fontWeight: '600' },
  deleteBtn: { paddingHorizontal: 12, paddingVertical: 6 },
  deleteText: { color: '#EF4444', fontSize: 13 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyEmoji: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#F1F5F9', marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: '#64748B', textAlign: 'center', lineHeight: 20 },
});
