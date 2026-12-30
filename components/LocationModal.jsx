import React from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const LocationModal = ({
  visible,
  onClose,
  locations,
  selectedLocation,
  onSelectLocation,
}) => {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title}>Select Delivery Location</Text>
            <TouchableOpacity onPress={onClose} hitSlop={10}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          {locations.map(loc => {
            const isSelected = loc.id === selectedLocation.id;
            return (
              <TouchableOpacity
                key={loc.id}
                style={[styles.row, isSelected && styles.rowActive]}
                onPress={() => {
                  onSelectLocation(loc);
                  onClose();
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.pin}>{loc.icon}</Text>
                <View style={styles.info}>
                  <Text style={[styles.city, isSelected && styles.cityActive]}>
                    {loc.city}
                  </Text>
                  <Text style={styles.address}>{loc.address}</Text>
                </View>
                {isSelected && <Text style={styles.check}>✓</Text>}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </Modal>
  );
};

export default LocationModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 28,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#DCDCDC',
    alignSelf: 'center',
    marginBottom: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    color: '#1A1A1A',
  },
  closeText: {
    fontSize: 18,
    color: '#666666',
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EFEFEF',
    marginBottom: 10,
    backgroundColor: '#FFFFFF',
  },
  rowActive: {
    borderColor: '#FF5A1F',
    backgroundColor: '#FFF8F5',
  },
  pin: {
    fontSize: 20,
    marginRight: 12,
  },
  info: {
    flex: 1,
  },
  city: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  cityActive: {
    color: '#FF5A1F',
  },
  address: {
    fontSize: 12,
    color: '#777777',
    marginTop: 2,
  },
  check: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FF5A1F',
  },
});
