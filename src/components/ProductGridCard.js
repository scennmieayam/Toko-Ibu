import React, { useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../utils/theme';
import { getStockStatus } from '../utils/productMeta';

const categoryIcons = {
  Beras: 'restaurant-outline',
  Minyak: 'water-outline',
  Mie: 'fast-food-outline',
  Gula: 'cube-outline',
  Telur: 'egg-outline',
  Lainnya: 'basket-outline',
};

export default function ProductGridCard({ product, badge, onPress }) {
  const [imageError, setImageError] = useState(false);
  const hasImage = product.gambar && !imageError;
  const stockStatus = getStockStatus(product.sisaStok);
  const isOutOfStock = stockStatus.key === 'habis';

  const formatRupiah = (angka) => (
    'Rp ' + (Number(angka) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  );

  return (
    <TouchableOpacity
      style={[styles.card, isOutOfStock && styles.cardDisabled]}
      onPress={onPress}
      activeOpacity={0.86}
    >
      <View style={styles.imageWrap}>
        {hasImage ? (
          <Image source={{ uri: product.gambar }} style={styles.image} onError={() => setImageError(true)} />
        ) : (
          <View style={styles.fallback}>
            <Ionicons name={categoryIcons[product.kategori] || categoryIcons.Lainnya} size={30} color={colors.primary} />
          </View>
        )}
      </View>
      <View style={styles.infoRow}>
        <View style={styles.infoText}>
          <Text style={styles.name} numberOfLines={2}>{product.namaBarang}</Text>
          <Text style={styles.price}>{formatRupiah(product.harga)}</Text>
          <Text
            style={[
              styles.stockBadge,
              { color: stockStatus.color, backgroundColor: stockStatus.backgroundColor },
            ]}
          >
            {stockStatus.label}
          </Text>
        </View>
        {badge > 0 ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '47.6%',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginHorizontal: 5,
    marginBottom: 12,
    minHeight: 188,
  },
  cardDisabled: {
    opacity: 0.62,
  },
  imageWrap: {
    height: 122,
    backgroundColor: colors.blueSoft,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  name: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '900',
    lineHeight: 17,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 9,
    paddingTop: 9,
    paddingBottom: 9,
  },
  infoText: {
    flex: 1,
    marginRight: 8,
  },
  price: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '900',
    marginTop: 3,
  },
  stockBadge: {
    alignSelf: 'flex-start',
    marginTop: 4,
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
    fontSize: 10,
    fontWeight: '900',
  },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '900',
  },
});
