import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const STAGES = [
  'Order Confirmed',
  'Preparing Food',
  'Out for Delivery',
  'Delivered!',
];

const OrderTrackingModal = ({
  visible,
  onClose,
  orderInfo,
  location,
  onCancelOrder,
}) => {
  const progress = useRef(new Animated.Value(0)).current;
  const [stageIndex, setStageIndex] = useState(0);
  const [eta, setEta] = useState(25);
  const [cancelled, setCancelled] = useState(false);

  useEffect(() => {
    if (!visible) {
      progress.setValue(0);
      setStageIndex(0);
      setEta(25);
      setCancelled(false);
      return;
    }

    if (cancelled) {
      return;
    }

    const anim = Animated.timing(progress, {
      toValue: 1,
      duration: 16000,
      useNativeDriver: false,
    });
    anim.start();

    const t1 = setTimeout(() => {
      setStageIndex(1);
      setEta(18);
    }, 3000);
    const t2 = setTimeout(() => {
      setStageIndex(2);
      setEta(8);
    }, 7000);
    const t3 = setTimeout(() => {
      setStageIndex(3);
      setEta(0);
    }, 16000);

    return () => {
      anim.stop();
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [visible, progress, cancelled]);

  const handleCancel = () => {
    setCancelled(true);
    progress.stopAnimation();
    if (onCancelOrder) {
      onCancelOrder();
    }
  };

  const riderLeft = progress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['10%', '48%', '78%'],
  });

  const riderTop = progress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['66%', '40%', '22%'],
  });

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Live Order Tracking</Text>
            <Text
              style={[
                styles.headerSubtitle,
                cancelled && styles.cancelledSubtitle,
              ]}
            >
              {cancelled
                ? 'Order Cancelled'
                : stageIndex === 3
                ? 'Your order has arrived!'
                : `Estimated Arrival: ${eta} mins`}
            </Text>
          </View>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Simulated Live Map */}
        <View style={styles.mapContainer}>
          {/* Map grid / blocks */}
          <View style={[styles.block, styles.blockTopLeft]} />
          <View style={[styles.block, styles.blockTopRight]} />
          <View style={[styles.block, styles.blockMidLeft]} />
          <View style={[styles.block, styles.blockBottomRight]} />

          {/* Roads */}
          <View style={styles.roadHorizontal} />
          <View style={styles.roadVertical} />
          <View style={styles.routeLine} />

          {/* Restaurant Pin */}
          <View style={styles.restaurantPin}>
            <Text style={styles.pinEmoji}>🏪</Text>
            <View style={styles.pinLabelBox}>
              <Text style={styles.pinLabel}>Kitchen</Text>
            </View>
          </View>

          {/* Customer Location Pin */}
          <View style={styles.customerPin}>
            <Text style={styles.pinEmoji}>📍</Text>
            <View style={[styles.pinLabelBox, styles.customerLabelBox]}>
              <Text style={styles.customerLabel}>Your Location</Text>
            </View>
          </View>

          {/* Animated Delivery Boy */}
          <Animated.View
            style={[
              styles.riderMarker,
              { left: riderLeft, top: riderTop },
            ]}
          >
            <Text style={styles.riderEmoji}>🛵</Text>
          </Animated.View>

          {/* Location badge on map */}
          <View style={styles.mapBadge}>
            <Text style={styles.mapBadgeText}>
              📍 Delivering to: {location || 'Mumbai, India'}
            </Text>
          </View>
        </View>

        {/* Status Steps */}
        <View style={styles.card}>
          <Text
            style={[
              styles.statusTitle,
              cancelled && styles.cancelledTitle,
            ]}
          >
            {cancelled ? '✕ Order Cancelled by You' : STAGES[stageIndex]}
          </Text>
          {cancelled ? (
            <Text style={styles.cancelledDesc}>
              Your order has been cancelled. Any online payment will be refunded
              within 2–3 business days.
            </Text>
          ) : (
            <>
              <View style={styles.progressBarBg}>
                <View
                  style={[
                    styles.progressBarFill,
                    { width: `${((stageIndex + 1) / STAGES.length) * 100}%` },
                  ]}
                />
              </View>
              <View style={styles.stageDotsRow}>
                {STAGES.map((stage, idx) => (
                  <Text
                    key={stage}
                    style={[
                      styles.stageStepText,
                      idx <= stageIndex && styles.stageStepActive,
                    ]}
                  >
                    {idx <= stageIndex ? '●' : '○'} {stage.split(' ')[0]}
                  </Text>
                ))}
              </View>
            </>
          )}
        </View>

        {/* Delivery Boy Card */}
        <View style={styles.card}>
          <View style={styles.riderRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarEmoji}>🧑</Text>
            </View>
            <View style={styles.riderDetails}>
              <Text style={styles.riderName}>Rahul Sharma</Text>
              <Text style={styles.riderMeta}>
                Delivery Partner • ★ 4.9 • MH-01-AB-2045
              </Text>
            </View>
            <View style={styles.callBadge}>
              <Text style={styles.callText}>📞 Call</Text>
            </View>
          </View>
        </View>

        {/* Order Summary */}
        {orderInfo && (
          <View style={styles.card}>
            <Text style={styles.summaryTitle}>Order Summary</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Items</Text>
              <Text style={styles.summaryValue}>{orderInfo.itemCount}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Payment</Text>
              <Text style={styles.summaryValue}>{orderInfo.paymentLabel}</Text>
            </View>
            {orderInfo.discount > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>
                  Coupon ({orderInfo.couponCode})
                </Text>
                <Text style={styles.discountValue}>− ₹{orderInfo.discount}</Text>
              </View>
            )}
            <View style={styles.summaryRow}>
              <Text style={styles.summaryTotalLabel}>Paid Total</Text>
              <Text style={styles.summaryTotalValue}>₹{orderInfo.total}</Text>
            </View>
          </View>
        )}

        {!cancelled && stageIndex < 3 && (
          <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
            <Text style={styles.cancelButtonText}>Cancel Order</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.doneButton} onPress={onClose}>
          <Text style={styles.doneButtonText}>Back to Menu</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
};

export default OrderTrackingModal;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8FA',
    paddingTop: 48,
    paddingHorizontal: 18,
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1A1A1A',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#FF5A1F',
    fontWeight: '700',
    marginTop: 2,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#EAEAEA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333333',
  },
  mapContainer: {
    height: 270,
    borderRadius: 20,
    backgroundColor: '#E8F0E8',
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#D4E0D4',
  },
  block: {
    position: 'absolute',
    backgroundColor: '#D7E5D7',
    borderRadius: 12,
  },
  blockTopLeft: {
    top: 20,
    left: 20,
    width: 90,
    height: 60,
  },
  blockTopRight: {
    top: 20,
    right: 20,
    width: 110,
    height: 70,
  },
  blockMidLeft: {
    top: 110,
    left: 30,
    width: 100,
    height: 80,
  },
  blockBottomRight: {
    bottom: 24,
    right: 24,
    width: 120,
    height: 70,
  },
  roadHorizontal: {
    position: 'absolute',
    top: '48%',
    left: 0,
    right: 0,
    height: 24,
    backgroundColor: '#FFFFFF',
  },
  roadVertical: {
    position: 'absolute',
    left: '48%',
    top: 0,
    bottom: 0,
    width: 24,
    backgroundColor: '#FFFFFF',
  },
  routeLine: {
    position: 'absolute',
    left: '16%',
    top: '45%',
    width: '68%',
    height: 4,
    backgroundColor: '#FF5A1F',
    borderRadius: 2,
    transform: [{ rotate: '-22deg' }],
    opacity: 0.7,
  },
  restaurantPin: {
    position: 'absolute',
    left: '8%',
    top: '64%',
    alignItems: 'center',
  },
  customerPin: {
    position: 'absolute',
    right: '8%',
    top: '16%',
    alignItems: 'center',
  },
  pinEmoji: {
    fontSize: 28,
  },
  pinLabelBox: {
    backgroundColor: '#1A1A1A',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginTop: 2,
  },
  pinLabel: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  customerLabelBox: {
    backgroundColor: '#FF5A1F',
  },
  customerLabel: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  riderMarker: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FF5A1F',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  riderEmoji: {
    fontSize: 22,
  },
  mapBadge: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    backgroundColor: 'rgba(26,26,26,0.85)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  mapBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#EFEFEF',
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1A1A1A',
    marginBottom: 10,
  },
  progressBarBg: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EEEEEE',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#1BA672',
    borderRadius: 4,
  },
  stageDotsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  stageStepText: {
    fontSize: 10,
    color: '#999999',
    fontWeight: '600',
  },
  stageStepActive: {
    color: '#1BA672',
    fontWeight: '800',
  },
  riderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFF3EE',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarEmoji: {
    fontSize: 22,
  },
  riderDetails: {
    flex: 1,
  },
  riderName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  riderMeta: {
    fontSize: 12,
    color: '#666666',
    marginTop: 2,
  },
  callBadge: {
    backgroundColor: '#EBF9F3',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  callText: {
    color: '#1BA672',
    fontSize: 12,
    fontWeight: '800',
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 13,
    color: '#666666',
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  discountValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1BA672',
  },
  summaryTotalLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1A1A1A',
    marginTop: 4,
  },
  summaryTotalValue: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FF5A1F',
    marginTop: 4,
  },
  doneButton: {
    backgroundColor: '#FF5A1F',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 'auto',
  },
  doneButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  cancelButton: {
    backgroundColor: '#FFE8E8',
    borderWidth: 1,
    borderColor: '#E23744',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  cancelButtonText: {
    color: '#E23744',
    fontSize: 14,
    fontWeight: '800',
  },
  cancelledSubtitle: {
    color: '#E23744',
  },
  cancelledTitle: {
    color: '#E23744',
  },
  cancelledDesc: {
    fontSize: 13,
    color: '#666666',
    lineHeight: 18,
  },
});
