import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../utils/theme';

export default function PrimaryButton({ title, icon, onPress, disabled, variant = 'primary', style }) {
  const isGhost = variant === 'ghost';

  return (
    <TouchableOpacity
      style={[
        styles.button,
        isGhost ? styles.ghostButton : styles.primaryButton,
        disabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.85}
    >
      {icon ? <Ionicons name={icon} size={19} color={isGhost ? colors.primary : '#fff'} /> : null}
      <Text style={[styles.text, isGhost && styles.ghostText]}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    paddingHorizontal: 14,
  },
  primaryButton: {
    backgroundColor: colors.primary,
  },
  ghostButton: {
    backgroundColor: colors.surfaceSoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
  },
  text: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '800',
    marginLeft: 7,
  },
  ghostText: {
    color: colors.primary,
  },
  disabled: {
    opacity: 0.65,
  },
});
