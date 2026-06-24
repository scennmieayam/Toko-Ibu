import React, { useCallback, useState } from 'react';
import { FlatList, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { getMonthlySalesReport, getSalesReport } from '../utils/storage';
import ScreenHeader from '../components/ScreenHeader';
import EmptyState from '../components/EmptyState';
import { colors } from '../utils/theme';

export default function LaporanScreen({ navigation }) {
  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth());
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
  const [report, setReport] = useState({
    today: { totalTransaksi: 0, totalItem: 0, omzet: 0, modal: 0, laba: 0, products: [] },
    monthly: {
      totalTransaksi: 0,
      totalItem: 0,
      omzet: 0,
      modal: 0,
      laba: 0,
      products: [],
      topByQty: null,
      topByOmzet: null,
      topByLaba: null,
    },
  });

  useFocusEffect(
    useCallback(() => {
      const fetchReport = async () => {
        const [dailyData, monthlyData] = await Promise.all([
          getSalesReport(),
          getMonthlySalesReport(selectedMonth, selectedYear),
        ]);
        setReport({
          today: dailyData.today,
          monthly: monthlyData,
        });
      };

      fetchReport();
    }, [selectedMonth, selectedYear])
  );

  const monthNames = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
  ];

  const formatRupiah = (angka) => {
    return 'Rp ' + angka.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };

  const SummaryCard = ({ title, data }) => (
    <View style={styles.summaryCard}>
      <Text style={styles.summaryTitle}>{title}</Text>
      <View style={styles.grid}>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Omzet</Text>
          <Text style={styles.metricValue}>{formatRupiah(data.omzet)}</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Modal</Text>
          <Text style={styles.metricValue}>{formatRupiah(data.modal)}</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Laba Kotor</Text>
          <Text style={[styles.metricValue, styles.profitText]}>{formatRupiah(data.laba)}</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Transaksi</Text>
          <Text style={styles.metricValue}>{data.totalTransaksi}</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Item Terjual</Text>
          <Text style={styles.metricValue}>{data.totalItem}</Text>
        </View>
      </View>
    </View>
  );

  const HighlightCard = ({ icon, title, item, valueLabel, value }) => (
    <View style={styles.highlightCard}>
      <View style={styles.highlightIcon}>
        <Ionicons name={icon} size={19} color="#2563EB" />
      </View>
      <View style={styles.highlightInfo}>
        <Text style={styles.highlightTitle}>{title}</Text>
        <Text style={styles.highlightName} numberOfLines={1}>
          {item ? item.namaBarang : 'Belum ada data'}
        </Text>
        <Text style={styles.highlightValue}>
          {item ? `${valueLabel} ${value(item)}` : 'Transaksi bulan ini masih kosong'}
        </Text>
      </View>
    </View>
  );

  const changeMonth = (direction) => {
    const nextDate = new Date(selectedYear, selectedMonth + direction, 1);
    setSelectedMonth(nextDate.getMonth());
    setSelectedYear(nextDate.getFullYear());
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader
        title="Laporan Pendapatan"
      />
      <FlatList
        data={report.monthly.products}
        keyExtractor={(item) => item.namaBarang}
        ListHeaderComponent={
          <View>
            <View style={styles.heroCard}>
              <Text style={styles.heroLabel}>Omzet Hari Ini</Text>
              <Text style={styles.heroValue}>{formatRupiah(report.today.omzet)}</Text>
              <Text style={styles.heroMeta}>
                {report.today.totalTransaksi} transaksi   {report.today.totalItem} item terjual
              </Text>
            </View>
            <View style={styles.periodHeader}>
              <TouchableOpacity style={styles.periodButton} onPress={() => changeMonth(-1)}>
                <Ionicons name="chevron-back" size={22} color="#2563EB" />
              </TouchableOpacity>
              <View style={styles.periodTitleContainer}>
                <Text style={styles.periodLabel}>Periode Bulanan</Text>
                <Text style={styles.periodTitle}>{monthNames[selectedMonth]} {selectedYear}</Text>
              </View>
              <TouchableOpacity style={styles.periodButton} onPress={() => changeMonth(1)}>
                <Ionicons name="chevron-forward" size={22} color="#2563EB" />
              </TouchableOpacity>
            </View>
            <SummaryCard title={`${monthNames[selectedMonth]} ${selectedYear}`} data={report.monthly} />
            <Text style={styles.sectionTitle}>Sorotan Produk</Text>
            <View style={styles.highlightGrid}>
              <HighlightCard
                icon="trending-up-outline"
                title="Paling Laris"
                item={report.monthly.topByQty}
                valueLabel="Terjual"
                value={(item) => `${item.qty} item`}
              />
              <HighlightCard
                icon="cash-outline"
                title="Omzet Terbesar"
                item={report.monthly.topByOmzet}
                valueLabel="Omzet"
                value={(item) => formatRupiah(item.omzet)}
              />
              <HighlightCard
                icon="stats-chart-outline"
                title="Laba Terbesar"
                item={report.monthly.topByLaba}
                valueLabel="Laba"
                value={(item) => formatRupiah(item.laba)}
              />
            </View>
            <Text style={styles.sectionTitle}>Produk Terjual Bulan Ini</Text>
          </View>
        }
        ListEmptyComponent={
          <EmptyState icon="bar-chart-outline" title="Belum ada data penjualan" />
        }
        renderItem={({ item }) => (
          <View style={styles.productCard}>
            <View style={styles.productInfo}>
              <Text style={styles.productName}>{item.namaBarang}</Text>
              <Text style={styles.productQty}>{item.qty} item terjual</Text>
            </View>
            <View style={styles.productNumbers}>
              <Text style={styles.productOmzet}>{formatRupiah(item.omzet)}</Text>
              <Text style={styles.productProfit}>Laba {formatRupiah(item.laba)}</Text>
            </View>
          </View>
        )}
        contentContainerStyle={styles.content}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    padding: 14,
    paddingBottom: 24,
  },
  heroCard: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  heroLabel: {
    color: '#EAF2FB',
    fontSize: 13,
    fontWeight: '800',
  },
  heroValue: {
    color: '#fff',
    fontSize: 25,
    fontWeight: '900',
    marginTop: 4,
  },
  heroMeta: {
    color: '#EAF2FB',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 12,
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 0,
    borderWidth: 0,
    marginBottom: 12,
  },
  periodHeader: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  periodButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  periodTitleContainer: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 10,
  },
  periodLabel: {
    display: 'none',
  },
  periodTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: colors.text,
  },
  summaryTitle: {
    display: 'none',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metric: {
    width: '48.5%',
    padding: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    marginBottom: 10,
  },
  metricLabel: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 5,
  },
  metricValue: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '900',
  },
  profitText: {
    color: '#15803D',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.text,
    marginTop: 8,
    marginBottom: 10,
  },
  highlightGrid: {
    marginBottom: 4,
  },
  highlightCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
  },
  highlightIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  highlightInfo: {
    flex: 1,
  },
  highlightTitle: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 2,
  },
  highlightName: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
  },
  highlightValue: {
    color: '#15803D',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
  productCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  productInfo: {
    flex: 1,
    marginRight: 10,
  },
  productName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.text,
  },
  productQty: {
    color: '#777',
    fontSize: 13,
    marginTop: 3,
  },
  productNumbers: {
    alignItems: 'flex-end',
  },
  productOmzet: {
    color: '#2563EB',
    fontWeight: 'bold',
    fontSize: 14,
  },
  productProfit: {
    color: '#15803D',
    fontWeight: '600',
    fontSize: 12,
    marginTop: 3,
  },
});
