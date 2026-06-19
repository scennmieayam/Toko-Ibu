import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { getStockStatus } from '../utils/productMeta';

const ProductCard = ({ namaBarang, harga, sisaStok, kategori, gambar, onPress, badge, mode = 'kasir' }) => {
  const stockStatus = getStockStatus(sisaStok);
  const showStockMeta = mode === 'stok';

  //format harga ke rupiah
  const formatRupiah = (angka) => {
    return 'Rp ' + angka.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };

  return (
    <TouchableOpacity 
      style={[styles.card, badge > 0 && styles.cardActive]} 
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View>
        <Image source={{ uri: gambar }} style={styles.image} />
        {badge > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        )}
      </View>
      <View style={styles.infoContainer}>
        <Text style={styles.title} numberOfLines={2}>{namaBarang}</Text>
        <Text style={styles.price}>{formatRupiah(harga)}</Text>
        {showStockMeta ? (
          <View style={styles.metaRow}>
            <Text style={styles.categoryPill}>{kategori || 'Lainnya'}</Text>
            <Text
              style={[
                styles.stockPill,
                { color: stockStatus.color, backgroundColor: stockStatus.backgroundColor },
              ]}
            >
              {stockStatus.label}
            </Text>
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginVertical: 5,
    marginHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 9,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  image: {
    width: 62,
    height: 62,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  infoContainer: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'center',
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 4,
  },
  price: {
    fontSize: 15,
    fontWeight: '800',
    color: '#15803D',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 7,
  },
  categoryPill: {
    backgroundColor: '#F3F4F6',
    color: '#4B5563',
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginRight: 6,
    marginBottom: 4,
  },
  stockPill: {
    fontSize: 12,
    fontWeight: '800',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 4,
  },
  cardActive: {
    borderWidth: 1.5,
    borderColor: '#2563EB',
  },
  badge: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: '#2563EB',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
});

export default ProductCard;
