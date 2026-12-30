import React, { useMemo, useState } from 'react';
import {
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { COUPONS, UPI_APPS } from './data';

const PAYMENT_METHODS = [
  { id: 'qr', label: 'QR Code', icon: '📷', subtitle: 'Scan & pay with any UPI app' },
  { id: 'upi', label: 'UPI', icon: '📱', subtitle: 'Google Pay, PhonePe, Paytm' },
  { id: 'card', label: 'Card', icon: '💳', subtitle: 'Credit / Debit Card' },
  { id: 'cod', label: 'Cash on Delivery', icon: '💵', subtitle: 'Pay when food arrives' },
];

const QR_PATTERN = [
  [1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1],
  [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
  [1, 0, 0, 0, 1, 0, 1, 1, 1, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1],
  [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0],
  [1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1],
  [0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 0],
  [1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1],
  [1, 0, 0, 0, 1, 0, 0, 0, 1, 1, 0, 1, 0],
  [1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 1, 1, 1],
  [1, 0, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1],
  [1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1],
];

const CartModal = ({
  visible,
  onClose,
  items,
  cart,
  onAdd,
  onRemove,
  onPlaceOrder,
}) => {
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('qr');
  const [selectedUpi, setSelectedUpi] = useState('gpay');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState('');

  const cartItems = useMemo(
    () => items.filter(item => (cart[item.id] || 0) > 0),
    [items, cart],
  );

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.price * cart[item.id], 0),
    [cartItems, cart],
  );

  const deliveryFee = subtotal > 0 ? 40 : 0;

  const discount = useMemo(() => {
    if (!appliedCoupon || subtotal === 0) return 0;
    if (subtotal < appliedCoupon.minOrder) return 0;
    if (appliedCoupon.type === 'delivery') return deliveryFee;
    if (appliedCoupon.type === 'flat') return Math.min(appliedCoupon.value, subtotal);
    const raw = Math.round((subtotal * appliedCoupon.value) / 100);
    return Math.min(raw, appliedCoupon.maxDiscount);
  }, [appliedCoupon, subtotal, deliveryFee]);

  const total = Math.max(0, subtotal + deliveryFee - discount);

  const applyCouponCode = codeRaw => {
    const code = codeRaw.trim().toUpperCase();
    if (!code) {
      setCouponError('Enter a coupon code');
      return;
    }
    const found = COUPONS.find(c => c.code === code);
    if (!found) {
      setCouponError('Invalid coupon code');
      return;
    }
    if (subtotal < found.minOrder) {
      setCouponError(`Minimum order ₹${found.minOrder} required for ${found.code}`);
      return;
    }
    setAppliedCoupon(found);
    setCouponInput(found.code);
    setCouponError('');
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput('');
    setCouponError('');
  };

  const handleOrderPress = () => {
    const methodObj = PAYMENT_METHODS.find(m => m.id === paymentMethod);
    const upiObj = UPI_APPS.find(u => u.id === selectedUpi);
    let paymentLabel = methodObj ? methodObj.label : 'QR Code';
    if (paymentMethod === 'upi' && upiObj) {
      paymentLabel = `UPI (${upiObj.name})`;
    } else if (paymentMethod === 'card' && cardNumber.trim().length >= 4) {
      const last4 = cardNumber.replace(/\s/g, '').slice(-4);
      paymentLabel = `Card •••• ${last4}`;
    }
    onPlaceOrder({
      total,
      discount,
      couponCode: appliedCoupon ? appliedCoupon.code : null,
      paymentLabel,
      itemCount: cartItems.reduce((sum, item) => sum + cart[item.id], 0),
    });
    setAppliedCoupon(null);
    setCouponInput('');
    setCouponError('');
  };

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
            <Text style={styles.title}>Your Cart</Text>
            <TouchableOpacity onPress={onClose} hitSlop={10}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          {cartItems.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyEmoji}>🛒</Text>
              <Text style={styles.emptyTitle}>Your cart is empty</Text>
              <Text style={styles.emptySubtitle}>
                Add some tasty dishes from the menu to get started.
              </Text>
              <TouchableOpacity style={styles.primaryButton} onPress={onClose}>
                <Text style={styles.primaryButtonText}>Browse Menu</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false}>
              {cartItems.map(item => (
                <View key={item.id} style={styles.itemRow}>
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <Text style={styles.itemPrice}>
                      ₹{item.price} × {cart[item.id]} = ₹
                      {item.price * cart[item.id]}
                    </Text>
                  </View>
                  <View style={styles.stepper}>
                    <TouchableOpacity
                      style={styles.stepBtn}
                      onPress={() => onRemove(item)}
                    >
                      <Text style={styles.stepText}>−</Text>
                    </TouchableOpacity>
                    <Text style={styles.qty}>{cart[item.id]}</Text>
                    <TouchableOpacity
                      style={styles.stepBtn}
                      onPress={() => onAdd(item)}
                    >
                      <Text style={styles.stepText}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}

              {/* Coupon Section */}
              <View style={styles.sectionBox}>
                <Text style={styles.sectionTitle}>🏷️ Apply Coupon</Text>
                <View style={styles.couponRow}>
                  <TextInput
                    style={styles.couponInput}
                    placeholder="Enter code (e.g. FOOD50)"
                    placeholderTextColor="#999999"
                    value={couponInput}
                    onChangeText={setCouponInput}
                    autoCapitalize="characters"
                  />
                  {appliedCoupon ? (
                    <TouchableOpacity
                      style={styles.removeCouponBtn}
                      onPress={removeCoupon}
                    >
                      <Text style={styles.removeCouponText}>Remove</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={styles.applyBtn}
                      onPress={() => applyCouponCode(couponInput)}
                    >
                      <Text style={styles.applyBtnText}>Apply</Text>
                    </TouchableOpacity>
                  )}
                </View>

                {couponError ? (
                  <Text style={styles.errorText}>{couponError}</Text>
                ) : null}
                {appliedCoupon ? (
                  <Text style={styles.appliedText}>
                    ✓ {appliedCoupon.code} applied! You saved ₹{discount}
                  </Text>
                ) : null}

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.chipsRow}
                >
                  {COUPONS.map(c => {
                    const isSelected = appliedCoupon?.code === c.code;
                    return (
                      <TouchableOpacity
                        key={c.code}
                        style={[
                          styles.couponChip,
                          isSelected && styles.couponChipActive,
                        ]}
                        onPress={() => applyCouponCode(c.code)}
                      >
                        <Text
                          style={[
                            styles.couponChipCode,
                            isSelected && styles.couponChipCodeActive,
                          ]}
                        >
                          {c.code}
                        </Text>
                        <Text style={styles.couponChipTitle}>{c.title}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>

              {/* Payment Method Section */}
              <View style={styles.sectionBox}>
                <Text style={styles.sectionTitle}>💳 Payment Method</Text>
                {PAYMENT_METHODS.map(method => {
                  const selected = paymentMethod === method.id;
                  return (
                    <TouchableOpacity
                      key={method.id}
                      style={[
                        styles.paymentRow,
                        selected && styles.paymentRowActive,
                      ]}
                      onPress={() => setPaymentMethod(method.id)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.paymentIcon}>{method.icon}</Text>
                      <View style={styles.paymentInfo}>
                        <Text style={styles.paymentLabel}>{method.label}</Text>
                        <Text style={styles.paymentSubtitle}>
                          {method.subtitle}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.radioOuter,
                          selected && styles.radioOuterActive,
                        ]}
                      >
                        {selected && <View style={styles.radioInner} />}
                      </View>
                    </TouchableOpacity>
                  );
                })}

                {paymentMethod === 'qr' && (
                  <View style={styles.qrCard}>
                    <Text style={styles.qrHeading}>
                      Scan QR to Pay ₹{total}
                    </Text>
                    <View style={styles.qrBox}>
                      {QR_PATTERN.map((row, rIdx) => (
                        <View key={rIdx} style={styles.qrRow}>
                          {row.map((cell, cIdx) => (
                            <View
                              key={cIdx}
                              style={[
                                styles.qrCell,
                                cell ? styles.qrCellDark : styles.qrCellLight,
                              ]}
                            />
                          ))}
                        </View>
                      ))}
                    </View>
                    <Text style={styles.qrUpiId}>UPI ID: foodapp@upi</Text>
                    <Text style={styles.qrHint}>
                      Scan using GPay, PhonePe, Paytm or BHIM
                    </Text>
                  </View>
                )}

                {paymentMethod === 'upi' && (
                  <View style={styles.upiGrid}>
                    {UPI_APPS.map(app => {
                      const active = selectedUpi === app.id;
                      return (
                        <TouchableOpacity
                          key={app.id}
                          style={[
                            styles.upiCard,
                            active && styles.upiCardActive,
                          ]}
                          onPress={() => setSelectedUpi(app.id)}
                          activeOpacity={0.8}
                        >
                          <View style={styles.upiLogoBox}>
                            <Image
                              source={{ uri: app.logo }}
                              style={styles.upiLogo}
                              resizeMode="contain"
                            />
                          </View>
                          <Text
                            style={[
                              styles.upiName,
                              active && styles.upiNameActive,
                            ]}
                          >
                            {app.name}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}

                {paymentMethod === 'card' && (
                  <View style={styles.cardForm}>
                    <TextInput
                      style={styles.cardInput}
                      placeholder="Card Number (1234 5678 9012 3456)"
                      placeholderTextColor="#999999"
                      keyboardType="number-pad"
                      maxLength={19}
                      value={cardNumber}
                      onChangeText={setCardNumber}
                    />
                    <TextInput
                      style={styles.cardInput}
                      placeholder="Cardholder Name"
                      placeholderTextColor="#999999"
                      value={cardName}
                      onChangeText={setCardName}
                    />
                    <View style={styles.cardRow}>
                      <TextInput
                        style={[styles.cardInput, styles.cardHalfLeft]}
                        placeholder="MM/YY"
                        placeholderTextColor="#999999"
                        maxLength={5}
                        value={cardExpiry}
                        onChangeText={setCardExpiry}
                      />
                      <TextInput
                        style={[styles.cardInput, styles.cardHalfRight]}
                        placeholder="CVV"
                        placeholderTextColor="#999999"
                        keyboardType="number-pad"
                        secureTextEntry
                        maxLength={4}
                        value={cardCvv}
                        onChangeText={setCardCvv}
                      />
                    </View>
                  </View>
                )}
              </View>

              {/* Bill Summary */}
              <View style={styles.billBox}>
                <View style={styles.billRow}>
                  <Text style={styles.billLabel}>Subtotal</Text>
                  <Text style={styles.billValue}>₹{subtotal}</Text>
                </View>
                <View style={styles.billRow}>
                  <Text style={styles.billLabel}>Delivery Fee</Text>
                  <Text style={styles.billValue}>₹{deliveryFee}</Text>
                </View>
                {discount > 0 && (
                  <View style={styles.billRow}>
                    <Text style={styles.discountLabel}>
                      Coupon Discount ({appliedCoupon.code})
                    </Text>
                    <Text style={styles.discountValue}>− ₹{discount}</Text>
                  </View>
                )}
                <View style={[styles.billRow, styles.totalRow]}>
                  <Text style={styles.totalLabel}>Total Payable</Text>
                  <Text style={styles.totalValue}>₹{total}</Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.primaryButton}
                onPress={handleOrderPress}
                activeOpacity={0.85}
              >
                <Text style={styles.primaryButtonText}>
                  {paymentMethod === 'qr'
                    ? `Confirm QR Payment & Order • ₹${total}`
                    : `Place Order • ₹${total}`}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
};

export default CartModal;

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
    paddingBottom: 24,
    maxHeight: '88%',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#DCDCDC',
    alignSelf: 'center',
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1A1A1A',
  },
  closeText: {
    fontSize: 18,
    color: '#666666',
    fontWeight: '700',
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F2',
  },
  itemInfo: {
    flex: 1,
    paddingRight: 10,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  itemPrice: {
    fontSize: 13,
    color: '#666666',
    marginTop: 2,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3EE',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FF5A1F',
  },
  stepBtn: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepText: {
    color: '#FF5A1F',
    fontSize: 16,
    fontWeight: '800',
  },
  qty: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1A1A1A',
    minWidth: 20,
    textAlign: 'center',
  },
  sectionBox: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  couponRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  couponInput: {
    flex: 1,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#1A1A1A',
    backgroundColor: '#FAFAFA',
    marginRight: 8,
  },
  applyBtn: {
    backgroundColor: '#FF5A1F',
    borderRadius: 10,
    paddingHorizontal: 16,
    height: 42,
    justifyContent: 'center',
  },
  applyBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
  },
  removeCouponBtn: {
    backgroundColor: '#FFE8E8',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 42,
    justifyContent: 'center',
  },
  removeCouponText: {
    color: '#D93025',
    fontWeight: '700',
    fontSize: 13,
  },
  errorText: {
    color: '#D93025',
    fontSize: 12,
    marginTop: 6,
    fontWeight: '600',
  },
  appliedText: {
    color: '#1BA672',
    fontSize: 12,
    marginTop: 6,
    fontWeight: '700',
  },
  chipsRow: {
    marginTop: 10,
  },
  couponChip: {
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderStyle: 'dashed',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    backgroundColor: '#FFFDFC',
  },
  couponChipActive: {
    borderColor: '#1BA672',
    backgroundColor: '#EBF9F3',
  },
  couponChipCode: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FF5A1F',
  },
  couponChipCodeActive: {
    color: '#1BA672',
  },
  couponChipTitle: {
    fontSize: 11,
    color: '#555555',
    marginTop: 2,
  },
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ECECEC',
    marginBottom: 8,
    backgroundColor: '#FFFFFF',
  },
  paymentRowActive: {
    borderColor: '#FF5A1F',
    backgroundColor: '#FFF8F5',
  },
  paymentIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  paymentInfo: {
    flex: 1,
  },
  paymentLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  paymentSubtitle: {
    fontSize: 11,
    color: '#777777',
    marginTop: 1,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#CCCCCC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioOuterActive: {
    borderColor: '#FF5A1F',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FF5A1F',
  },
  qrCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8E8E8',
    marginTop: 4,
    marginBottom: 6,
  },
  qrHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1A1A1A',
    marginBottom: 10,
  },
  qrBox: {
    backgroundColor: '#FFFFFF',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  qrRow: {
    flexDirection: 'row',
  },
  qrCell: {
    width: 10,
    height: 10,
  },
  qrCellDark: {
    backgroundColor: '#1A1A1A',
  },
  qrCellLight: {
    backgroundColor: '#FFFFFF',
  },
  qrUpiId: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FF5A1F',
    marginTop: 10,
  },
  qrHint: {
    fontSize: 11,
    color: '#666666',
    marginTop: 2,
  },
  billBox: {
    backgroundColor: '#F8F8FA',
    borderRadius: 14,
    padding: 14,
    marginTop: 12,
    marginBottom: 14,
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  billLabel: {
    fontSize: 14,
    color: '#666666',
  },
  billValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  discountLabel: {
    fontSize: 14,
    color: '#1BA672',
    fontWeight: '600',
  },
  discountValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1BA672',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
    paddingTop: 8,
    marginTop: 4,
    marginBottom: 0,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1A1A1A',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FF5A1F',
  },
  primaryButton: {
    backgroundColor: '#FF5A1F',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    width: '100%',
    marginBottom: 8,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 28,
  },
  emptyEmoji: {
    fontSize: 44,
    marginBottom: 10,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#777777',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 20,
  },
  upiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 6,
    marginBottom: 4,
  },
  upiCard: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
    marginBottom: 8,
  },
  upiCardActive: {
    borderColor: '#FF5A1F',
    backgroundColor: '#FFF8F5',
  },
  upiLogoBox: {
    width: 34,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  upiLogo: {
    width: 34,
    height: 22,
  },
  upiName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#333333',
    flexShrink: 1,
  },
  upiNameActive: {
    color: '#FF5A1F',
  },
  cardForm: {
    backgroundColor: '#F8F9FA',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E8E8E8',
    marginTop: 4,
  },
  cardInput: {
    height: 42,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    paddingHorizontal: 12,
    fontSize: 13,
    color: '#1A1A1A',
    marginBottom: 8,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardHalfLeft: {
    flex: 1,
    marginRight: 6,
    marginBottom: 0,
  },
  cardHalfRight: {
    flex: 1,
    marginLeft: 6,
    marginBottom: 0,
  },
});
