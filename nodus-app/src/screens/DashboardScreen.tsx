import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PieChart, BarChart } from 'react-native-gifted-charts';
import { ScalePressable } from '@/components/ScalePressable';
import { useTransactionsByMonth, useMonthlyTrends } from '@/hooks/useDatabase';
import { useMonthSummary } from '@/hooks/useMonthSummary';
import { formatMonthLabel } from '@/lib/nubank-parser';
import { generateAndSharePDF } from '@/lib/pdf-generator';
import { exportAndShareCSV } from '@/lib/csv-exporter';
import { subscribeSyncStatus } from '@/lib/sync';


function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Math.abs(value));
}

function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function addMonths(month: string, delta: number): string {
  const [year, m] = month.split('-').map(Number);
  const date = new Date(year, m - 1 + delta, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function AnimatedCategoryBar({ color, percentage }: { color: string; percentage: number }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: percentage,
      duration: 600,
      delay: 100,
      useNativeDriver: false,
    }).start();
  }, [percentage]);

  const width = anim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.barTrack}>
      <Animated.View style={[styles.barFill, { backgroundColor: color, width }]} />
    </View>
  );
}

export default function DashboardScreen({ navigation }: any) {
  const [month, setMonth] = useState(getCurrentMonth());
  const [syncStatus, setSyncStatus] = useState<string>('idle');
  const { transactions, loading } = useTransactionsByMonth(month);
  const summary = useMonthSummary(transactions);
  const { trends, refresh: refreshTrends } = useMonthlyTrends();

  useEffect(() => {
    const unsub = subscribeSyncStatus(setSyncStatus);
    return unsub;
  }, []);

  useEffect(() => {
    refreshTrends();
  }, [transactions, refreshTrends]);

  const pieData = summary.categorySummaries
    .filter(c => c.total > 0)
    .map(c => ({ value: c.total, color: c.color, label: c.categoryName }));

  const barData: any[] = [];
  trends.forEach((item) => {
    const [_, m] = item.month.split('-');
    const monthsShort = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const label = monthsShort[parseInt(m, 10) - 1] || item.month;

    barData.push({
      value: item.totalIncome,
      label: label,
      spacing: 4,
      labelWidth: 30,
      labelTextStyle: { color: '#908fa0', fontSize: 9 },
      frontColor: '#22C55E',
      onPress: () => setMonth(item.month),
    });
    barData.push({
      value: item.totalExpenses,
      frontColor: '#ffb4ab',
      onPress: () => setMonth(item.month),
    });
  });

  const handleExportPDF = async () => {
    if (transactions.length === 0) {
      Alert.alert('Exportar PDF', 'Não há transações para exportar neste mês.');
      return;
    }
    try {
      await generateAndSharePDF(summary, transactions);
    } catch (e: any) {
      console.error(e);
      Alert.alert('Erro ao exportar PDF', e?.message ?? 'Não foi possível gerar o PDF.');
    }
  };

  const handleExportCSV = async () => {
    if (transactions.length === 0) {
      Alert.alert('Exportar CSV', 'Não há transações para exportar neste mês.');
      return;
    }
    try {
      await exportAndShareCSV(transactions, month);
    } catch (e: any) {
      Alert.alert('Erro', 'Não foi possível exportar o CSV.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.appTitle}>Nodus</Text>
          {syncStatus === 'syncing' && (
            <View style={styles.syncRow}>
              <ActivityIndicator size={10} color="#A5B4FC" />
              <Text style={styles.syncText}>Sincronizando...</Text>
            </View>
          )}
        </View>
        <View style={styles.exportRow}>
          <ScalePressable style={styles.exportBtn} onPress={handleExportPDF}>
            <Text style={styles.exportBtnText}>PDF</Text>
          </ScalePressable>
          <ScalePressable style={styles.exportBtn} onPress={handleExportCSV}>
            <Text style={styles.exportBtnText}>CSV</Text>
          </ScalePressable>
        </View>
      </View>

      {/* Month navigation */}
      <View style={styles.monthNav}>
        <TouchableOpacity onPress={() => setMonth(addMonths(month, -1))} style={styles.navBtn}>
          <Text style={styles.navArrow}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.monthLabel}>{formatMonthLabel(month)}</Text>
        <TouchableOpacity onPress={() => setMonth(addMonths(month, 1))} style={styles.navBtn}>
          <Text style={styles.navArrow}>›</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator color="#6366F1" style={{ marginTop: 40 }} />
      ) : transactions.length === 0 ? (
        /* Empty state */
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>📥</Text>
          <Text style={styles.emptyTitle}>Nenhum dado para {formatMonthLabel(month)}</Text>
          <Text style={styles.emptySubtitle}>Importe um extrato do Nubank para começar</Text>
          <ScalePressable
            style={styles.importButton}
            onPress={() => navigation.navigate('Import')}
          >
            <Text style={styles.importButtonText}>Importar extrato</Text>
          </ScalePressable>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {/* Pending alert */}
          {summary.pendingReviewCount > 0 && (
            <TouchableOpacity
              style={styles.alertBanner}
              onPress={() => navigation.navigate('Alerts', { initialMonth: month })}
            >
              <Text style={styles.alertText}>
                🔔 {summary.pendingReviewCount} transaç{summary.pendingReviewCount === 1 ? 'ão' : 'ões'} aguardando classificação
              </Text>
              <Text style={styles.alertChevron}>›</Text>
            </TouchableOpacity>
          )}

          {/* Summary cards */}
          <View style={styles.cardsRow}>
            <View style={[styles.card, styles.cardExpense]}>
              <Text style={styles.cardLabel}>Gasto</Text>
              <Text style={[styles.cardValue, { color: '#ffb4ab' }]}>-{formatCurrency(summary.totalExpenses)}</Text>
            </View>
            <View style={[styles.card, styles.cardIncome]}>
              <Text style={styles.cardLabel}>Recebido</Text>
              <Text style={[styles.cardValue, { color: '#22C55E' }]}>+{formatCurrency(summary.totalIncome)}</Text>
            </View>
          </View>

          {/* Monthly Trends Bar Chart */}
          {trends.length > 0 && (
            <View style={styles.trendsSection}>
              <Text style={styles.sectionTitle}>Histórico Comparativo</Text>
              <View style={styles.trendsChartContainer}>
                <ScrollView 
                  horizontal 
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingRight: 20 }}
                >
                  <BarChart
                    data={barData}
                    barWidth={12}
                    spacing={6}
                    roundedTop
                    hideRules
                    xAxisThickness={0}
                    yAxisThickness={0}
                    yAxisTextStyle={{ color: '#908fa0', fontSize: 9 }}
                    noOfSections={3}
                    maxValue={Math.max(...trends.flatMap(t => [t.totalIncome, t.totalExpenses])) * 1.1 || 1000}
                    height={130}
                    isAnimated
                    animationDuration={600}
                    width={trends.length * 52}
                  />
                </ScrollView>
              </View>
            </View>
          )}

          {/* Pie Chart */}
          {pieData.length > 0 && (
            <View style={styles.chartContainer}>
              <View style={styles.chartWrapper}>
                <PieChart
                  data={pieData}
                  donut
                  innerRadius={78}
                  radius={90}
                  centerLabelComponent={() => (
                    <View style={styles.chartCenter}>
                      <Text style={styles.chartCenterValue}>{formatCurrency(summary.totalExpenses)}</Text>
                      <Text style={styles.chartCenterLabel}>TOTAL</Text>
                    </View>
                  )}
                />
              </View>
              {/* Legend */}
              <View style={styles.legend}>
                {summary.categorySummaries.slice(0, 6).map(cat => (
                  <View key={cat.categoryId} style={styles.legendCardItem}>
                    <View style={styles.legendCardLeft}>
                      <View style={[styles.legendDot, { backgroundColor: cat.color }]} />
                      <Text style={styles.legendName} numberOfLines={1}>{cat.categoryName}</Text>
                    </View>
                    <View style={styles.legendRight}>
                      <Text style={styles.legendValue}>{formatCurrency(cat.total)}</Text>
                      <AnimatedCategoryBar color={cat.color} percentage={cat.percentage} />
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Investments section */}
          {summary.totalInvested > 0 || summary.totalRedeemed > 0 ? (
            <View style={styles.investSection}>
              <Text style={styles.sectionTitle}>📈 Investimentos</Text>
              <View style={styles.cardsRow}>
                <View style={styles.card}>
                  <Text style={styles.cardLabel}>Aplicado</Text>
                  <Text style={[styles.cardValue, { color: '#EF4444' }]}>{formatCurrency(summary.totalInvested)}</Text>
                </View>
                <View style={styles.card}>
                  <Text style={styles.cardLabel}>Resgatado</Text>
                  <Text style={[styles.cardValue, { color: '#22C55E' }]}>{formatCurrency(summary.totalRedeemed)}</Text>
                </View>
              </View>
            </View>
          ) : null}

          {/* Top expenses */}
          {summary.topExpenses.length > 0 && (
            <View style={styles.topSection}>
              <Text style={styles.sectionTitle}>Maiores Despesas</Text>
              {summary.topExpenses.map(t => (
                <View key={t.id} style={styles.topRow}>
                  <View style={styles.topLeft}>
                    <Text style={styles.topDesc} numberOfLines={1}>{t.description.substring(0, 40)}</Text>
                    <Text style={styles.topCat}>{t.categoryName}</Text>
                  </View>
                  <Text style={styles.topValue}>{formatCurrency(t.value)}</Text>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b1326' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 4 },
  appTitle: { fontSize: 22, fontWeight: '800', color: '#c0c1ff', letterSpacing: 0.5 },
  syncRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  syncText: { fontSize: 10, color: '#A5B4FC' },
  exportRow: { flexDirection: 'row', gap: 8 },
  exportBtn: { backgroundColor: '#1E293B', borderRadius: 20, paddingVertical: 6, paddingHorizontal: 16, borderWidth: 1, borderColor: '#334155' },
  exportBtnText: { color: '#dae2fd', fontSize: 12, fontWeight: '700' },
  monthNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 8, gap: 16, marginTop: 8 },
  navBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#171f33', borderWidth: 1, borderColor: '#334155', justifyContent: 'center', alignItems: 'center' },
  navArrow: { fontSize: 20, color: '#908fa0', fontWeight: 'bold', marginTop: -2 },
  monthLabel: { fontSize: 18, fontWeight: '700', color: '#F1F5F9', minWidth: 140, textAlign: 'center' },
  scroll: { padding: 24, paddingBottom: 40 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyEmoji: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#F1F5F9', textAlign: 'center', marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: '#64748B', textAlign: 'center', marginBottom: 24 },
  importButton: { backgroundColor: '#6366F1', borderRadius: 12, paddingVertical: 14, paddingHorizontal: 28 },
  importButtonText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  alertBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(192,193,255,0.1)', borderWidth: 1, borderColor: '#334155', borderRadius: 12, padding: 12, marginBottom: 20 },
  alertText: { flex: 1, color: '#dae2fd', fontSize: 13, fontWeight: '500' },
  alertChevron: { color: '#908fa0', fontSize: 20 },
  cardsRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  card: { flex: 1, backgroundColor: '#171f33', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#334155' },
  cardExpense: {},
  cardIncome: {},
  cardBalance: {},
  cardLabel: { fontSize: 11, color: '#908fa0', marginBottom: 6, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  cardValue: { fontSize: 18, fontWeight: '800' },
  chartContainer: { backgroundColor: 'transparent', padding: 0, marginBottom: 24 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#94A3B8', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  chartWrapper: { alignItems: 'center', marginBottom: 24 },
  chartCenter: { alignItems: 'center' },
  chartCenterValue: { fontSize: 20, fontWeight: '800', color: '#FFFFFF' },
  chartCenterLabel: { fontSize: 10, color: '#908fa0', fontWeight: '700', letterSpacing: 1, marginTop: 2 },
  legend: { gap: 2 },
  legendCardItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#171f33', borderColor: '#334155', borderWidth: 1, borderRadius: 12, paddingVertical: 14, paddingHorizontal: 16, marginBottom: 8 },
  legendCardLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  legendRight: { alignItems: 'flex-end', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendName: { fontSize: 14, color: '#dae2fd', fontWeight: '500' },
  legendValue: { fontSize: 14, fontWeight: '700', color: '#F1F5F9' },
  barTrack: { width: 80, height: 4, borderRadius: 2, backgroundColor: '#1E293B', overflow: 'hidden' },
  barFill: { height: 4, borderRadius: 2 },
  investSection: { marginBottom: 24 },
  topSection: { backgroundColor: '#171f33', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#334155', marginBottom: 16 },
  topRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#0b1326' },
  topLeft: { flex: 1 },
  topDesc: { fontSize: 13, color: '#F1F5F9', marginBottom: 2 },
  topCat: { fontSize: 11, color: '#64748B' },
  topValue: { fontSize: 14, fontWeight: '800', color: '#EF4444' },
  trendsSection: { backgroundColor: '#171f33', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#334155', marginBottom: 24 },
  trendsChartContainer: { marginTop: 8, alignItems: 'center' },
});
