import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const PromoBanner = ({ onPressOrder }) => {
  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <View style={styles.tag}>
          <Text style={styles.tagText}>LIMITED OFFER</Text>
        </View>
        <Text style={styles.title}>Get 50% OFF</Text>
        <Text style={styles.subtitle}>On your first food order with code</Text>
        <TouchableOpacity
          style={styles.button}
          onPress={onPressOrder}
          activeOpacity={0.85}
        >
          <Text style={styles.buttonText}>Use FOOD50</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.right}>
        <Text style={styles.heroEmoji}>🍔</Text>
      </View>
    </View>
  );
};

export default PromoBanner;

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 18,
    marginTop: 8,
    marginBottom: 14,
    borderRadius: 20,
    backgroundColor: '#1F1F2E',
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  left: {
    flex: 1,
    paddingRight: 10,
  },
  tag: {
    alignSelf: 'flex-start',
    backgroundColor: '#FF5A1F',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginBottom: 8,
  },
  tagText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
  },
  subtitle: {
    color: '#CCCCCC',
    fontSize: 12,
    marginTop: 4,
    marginBottom: 12,
  },
  button: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  buttonText: {
    color: '#1F1F2E',
    fontSize: 12,
    fontWeight: '800',
  },
  right: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: 'rgba(255,90,31,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroEmoji: {
    fontSize: 42,
  },
});
