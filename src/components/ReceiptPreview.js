import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { buildReceiptLines } from '../utils/receipt';

export default function ReceiptPreview({ transaction, storeProfile }) {
  if (!transaction) return null;

  return (
    <View style={styles.paper}>
      {buildReceiptLines(transaction, storeProfile).map((line, index) => (
        <Text key={`${line}-${index}`} style={styles.line}>
          {line || ' '}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  paper: {
    backgroundColor: '#fff',
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#eee',
    alignSelf: 'center',
    width: 300,
  },
  line: {
    color: '#111',
    fontFamily: 'monospace',
    fontSize: 12,
    lineHeight: 17,
  },
});
