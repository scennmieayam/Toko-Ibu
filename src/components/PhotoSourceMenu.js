import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../utils/theme';

export default function PhotoSourceMenu({
  visible,
  onClose,
  onPickGallery,
  onTakePhoto,
  onRemovePhoto,
  showRemove = false,
  topOffset = 190,
}) {
  const handleGallery = () => {
    onClose?.();
    setTimeout(() => onPickGallery?.(), 120);
  };

  const handleCamera = () => {
    onClose?.();
    setTimeout(() => onTakePhoto?.(), 120);
  };

  const handleRemove = () => {
    onClose?.();
    onRemovePhoto?.();
  };

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      <TouchableOpacity
        style={[styles.backdrop, { paddingTop: topOffset }]}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={styles.menu}>
          <TouchableOpacity style={styles.option} onPress={handleGallery} activeOpacity={0.82}>
            <Ionicons name="image-outline" size={17} color={colors.primary} />
            <Text style={styles.optionText}>Dari Galeri</Text>
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity style={styles.option} onPress={handleCamera} activeOpacity={0.82}>
            <Ionicons name="camera-outline" size={17} color={colors.primary} />
            <Text style={styles.optionText}>Dari Kamera</Text>
          </TouchableOpacity>

          {showRemove ? (
            <>
              <View style={styles.divider} />
              <TouchableOpacity style={styles.option} onPress={handleRemove} activeOpacity={0.82}>
                <Ionicons name="trash-outline" size={17} color={colors.danger} />
                <Text style={[styles.optionText, styles.removeText]}>Hapus Foto</Text>
              </TouchableOpacity>
            </>
          ) : null}
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(6, 35, 74, 0.08)',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  menu: {
    width: 168,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#0B3768',
    shadowOpacity: 0.16,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  option: {
    minHeight: 48,
    paddingHorizontal: 14,
    alignItems: 'center',
    flexDirection: 'row',
  },
  optionText: {
    marginLeft: 10,
    color: colors.text,
    fontSize: 13,
    fontWeight: '900',
  },
  removeText: {
    color: colors.danger,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
});
