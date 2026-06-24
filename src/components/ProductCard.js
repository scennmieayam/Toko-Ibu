import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getStockStatus } from '../utils/productMeta';
import { colors } from '../utils/theme';

export default function ProductCard({
  namaBarang,
  harga,
  sisaStok,
  gambar,
  onPress,
  badge,
  mode = 'kasir',
  showRestockButton = false,
  onRestock,
}) {
  const stockStatus = getStockStatus(sisaStok);
  const showStockMeta = mode === 'stok';

  const formatRupiah = (angka) => (
    'Rp ' + (Number(angka) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  );

  return (
    <TouchableOpacity
      style={[styles.card, badge > 0 && styles.cardActive]}
      onPress={onPress}
      activeOpacity={0.82}
    >
      <View>
        {gambar ? (
          <Image source={{ uri: gambar }} style={styles.image} />
        ) : (
          <View style={styles.imageFallback}>
            <Ionicons name="cube-outline" size={23} color={colors.primary} />
          </View>
        )}
        {badge > 0 ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.title} numberOfLines={1}>{namaBarang}</Text>
        {showStockMeta ? (
          <View style={styles.metaRow}>
            <Text
              style={[
                styles.stockPill,
                { color: stockStatus.color, backgroundColor: stockStatus.backgroundColor },
              ]}
            >
              {stockStatus.label}
            </Text>
            <Text style={styles.price}>{formatRupiah(harga)}</Text>
          </View>
        ) : (
          <Text style={styles.priceStandalone}>{formatRupiah(harga)}</Text>
        )}
      </View>

      {showStockMeta ? (
        <View style={styles.rightActions}>
          {showRestockButton ? (
            <TouchableOpacity
              style={styles.buyButton}
              onPress={(event) => {
                event.stopPropagation?.();
                onRestock?.();
              }}
              activeOpacity={0.85}
            >
              <Ionicons name="bag-handle-outline" size={13} color={colors.primaryDark} />
              <Text style={styles.buyText}>Beli</Text>
            </TouchableOpacity>
          ) : null}
          <Ionicons name="chevron-forward" size={16} color={colors.muted} />
        </View>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    marginVertical: 4,
    marginHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  image: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: colors.blueSoft,
  },
  imageFallback: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoContainer: {
    flex: 1,
    marginLeft: 11,
    justifyContent: 'center',
  },
  title: {
    fontSize: 14,
    fontWeight: '900',
    color: colors.text,
  },
  priceStandalone: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '900',
    marginTop: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  stockPill: {
    fontSize: 10,
    fontWeight: '900',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 7,
  },
  price: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '900',
    marginLeft: 7,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
  },
  buyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginRight: 8,
  },
  buyText: {
    color: colors.primaryDark,
    fontSize: 11,
    fontWeight: '900',
    marginLeft: 4,
  },
  cardActive: {
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  badge: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: colors.primary,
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
