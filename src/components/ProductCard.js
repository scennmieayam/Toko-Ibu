import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { getStockStatus } from '../utils/productMeta';

const ProductCard = ({ namaBarang, harga, sisaStok, kategori, gambar, onPress, badge }) => {
  const stockStatus = getStockStatus(sisaStok);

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
        <Text style={{
          fontSize: 13,
          fontWeight: '700',
          color: sisaStok === 0 ? '#B71C1C' : sisaStok <= 5 ? '#D32F2F' : '#F57C00',
        }}>
          {sisaStok === 0 ? 'HABIS' : `Stok: ${sisaStok}`}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    marginVertical: 6,
    marginHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  image: {
    width: 68,
    height: 68,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  infoContainer: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  price: {
    fontSize: 15,
    fontWeight: '600',
    color: '#15803D',
    marginBottom: 6,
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
