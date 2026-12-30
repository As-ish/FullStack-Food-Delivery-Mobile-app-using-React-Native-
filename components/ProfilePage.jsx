import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const API_BASE_URL =
  Platform.OS === 'android' ? 'http://10.0.2.2:5000' : 'http://localhost:5000';

const ADDRESS_LABELS = ['Home', 'Work', 'Other'];
const GENDER_OPTIONS = ['Male', 'Female', 'Other', 'Prefer not to say'];
const STATE_OPTIONS = [
  'Andhra Pradesh',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

const DropdownField = ({ label, value, placeholder, options, onSelect }) => {
  const [open, setOpen] = useState(false);

  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        style={styles.dropdownButton}
        onPress={() => setOpen(true)}
        activeOpacity={0.8}
      >
        <Text
          style={[
            styles.dropdownText,
            !value && styles.dropdownPlaceholder,
          ]}
          numberOfLines={1}
        >
          {value || placeholder}
        </Text>
        <Text style={styles.dropdownArrow}>▾</Text>
      </TouchableOpacity>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setOpen(false)}
        >
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Select {label}</Text>
            <ScrollView style={styles.modalList}>
              {options.map(option => {
                const selected = value === option;
                return (
                  <TouchableOpacity
                    key={option}
                    style={[
                      styles.modalOption,
                      selected && styles.modalOptionSelected,
                    ]}
                    onPress={() => {
                      onSelect(option);
                      setOpen(false);
                    }}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.modalOptionText,
                        selected && styles.modalOptionTextSelected,
                      ]}
                    >
                      {option}
                    </Text>
                    {selected ? <Text style={styles.checkMark}>✓</Text> : null}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const ProfilePage = ({ user, onUpdateUser, onBack, onLogout }) => {
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [gender, setGender] = useState(user?.gender || '');
  const [dob, setDob] = useState(user?.dob || '');

  const [addressLabel, setAddressLabel] = useState(
    user?.address?.label || 'Home',
  );
  const [houseNo, setHouseNo] = useState(user?.address?.houseNo || '');
  const [street, setStreet] = useState(user?.address?.street || '');
  const [landmark, setLandmark] = useState(user?.address?.landmark || '');
  const [city, setCity] = useState(user?.address?.city || '');
  const [stateName, setStateName] = useState(user?.address?.state || '');
  const [pincode, setPincode] = useState(user?.address?.pincode || '');

  const [personalOpen, setPersonalOpen] = useState(true);
  const [addressOpen, setAddressOpen] = useState(true);

  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  useEffect(() => {
    if (!statusMessage) {
      return undefined;
    }
    const timer = setTimeout(() => setStatusMessage(null), 3000);
    return () => clearTimeout(timer);
  }, [statusMessage]);

  const handleSave = async () => {
    if (!email.trim() && !phone.trim()) {
      setStatusMessage({
        type: 'error',
        text: 'Please keep at least an email ID or phone number.',
      });
      return;
    }

    setSaving(true);
    setStatusMessage(null);
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/profile/${user.id}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            gender: gender.trim(),
            dob: dob.trim(),
            address: {
              label: addressLabel,
              houseNo: houseNo.trim(),
              street: street.trim(),
              landmark: landmark.trim(),
              city: city.trim(),
              state: stateName.trim(),
              pincode: pincode.trim(),
            },
          }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        setStatusMessage({
          type: 'error',
          text: data.message || 'Could not save details.',
        });
        return;
      }
      onUpdateUser(data.user);
      setStatusMessage({
        type: 'success',
        text: 'Personal details and address saved successfully.',
      });
    } catch (_err) {
      setStatusMessage({
        type: 'error',
        text: 'Cannot connect to server. Please make sure the backend is running.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={onBack}
          activeOpacity={0.7}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Personal Details & Address</Text>
        <View style={styles.topBarSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {statusMessage ? (
          <View
            style={[
              styles.banner,
              statusMessage.type === 'success'
                ? styles.successBanner
                : styles.errorBanner,
            ]}
          >
            <Text
              style={[
                styles.bannerText,
                statusMessage.type === 'success'
                  ? styles.successBannerText
                  : styles.errorBannerText,
              ]}
            >
              {statusMessage.type === 'success' ? '✓ ' : '⚠ '}
              {statusMessage.text}
            </Text>
          </View>
        ) : null}

        <View style={styles.card}>
          <TouchableOpacity
            style={styles.sectionHeader}
            onPress={() => setPersonalOpen(prev => !prev)}
            activeOpacity={0.7}
          >
            <Text style={styles.sectionTitle}>Personal Details</Text>
            <Text style={styles.sectionChevron}>
              {personalOpen ? '▾' : '▸'}
            </Text>
          </TouchableOpacity>

          {personalOpen ? (
            <View>
              <Text style={styles.label}>Full Name</Text>
              <TextInput
                style={styles.input}
                placeholder="Your full name"
                placeholderTextColor="#999999"
                value={name}
                onChangeText={setName}
              />

              <Text style={styles.label}>Email ID</Text>
              <TextInput
                style={styles.input}
                placeholder="name@example.com"
                placeholderTextColor="#999999"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />

              <Text style={styles.label}>Phone Number</Text>
              <TextInput
                style={styles.input}
                placeholder="10-digit phone number"
                placeholderTextColor="#999999"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />

              <View style={styles.row}>
                <View style={styles.halfField}>
                  <DropdownField
                    label="Gender"
                    value={gender}
                    placeholder="Select Gender"
                    options={GENDER_OPTIONS}
                    onSelect={setGender}
                  />
                </View>
                <View style={styles.halfField}>
                  <Text style={styles.label}>Date of Birth</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="DD/MM/YYYY"
                    placeholderTextColor="#999999"
                    value={dob}
                    onChangeText={setDob}
                  />
                </View>
              </View>
            </View>
          ) : null}
        </View>

        <View style={styles.card}>
          <TouchableOpacity
            style={styles.sectionHeader}
            onPress={() => setAddressOpen(prev => !prev)}
            activeOpacity={0.7}
          >
            <Text style={styles.sectionTitle}>Delivery Address</Text>
            <Text style={styles.sectionChevron}>
              {addressOpen ? '▾' : '▸'}
            </Text>
          </TouchableOpacity>

          {addressOpen ? (
            <View>
              <Text style={styles.label}>Address Type</Text>
              <View style={styles.labelChipRow}>
                {ADDRESS_LABELS.map(item => {
                  const selected = addressLabel === item;
                  return (
                    <TouchableOpacity
                      key={item}
                      style={[styles.chip, selected && styles.chipSelected]}
                      onPress={() => setAddressLabel(item)}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          selected && styles.chipTextSelected,
                        ]}
                      >
                        {item}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={styles.label}>House / Flat No.</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Flat 204, Tower B"
                placeholderTextColor="#999999"
                value={houseNo}
                onChangeText={setHouseNo}
              />

              <Text style={styles.label}>Street / Area / Locality</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. MG Road, Sector 14"
                placeholderTextColor="#999999"
                value={street}
                onChangeText={setStreet}
              />

              <Text style={styles.label}>Landmark (Optional)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Near City Mall"
                placeholderTextColor="#999999"
                value={landmark}
                onChangeText={setLandmark}
              />

              <View style={styles.row}>
                <View style={styles.halfField}>
                  <Text style={styles.label}>City</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="City"
                    placeholderTextColor="#999999"
                    value={city}
                    onChangeText={setCity}
                  />
                </View>
                <View style={styles.halfField}>
                  <DropdownField
                    label="State"
                    value={stateName}
                    placeholder="Select State"
                    options={STATE_OPTIONS}
                    onSelect={setStateName}
                  />
                </View>
              </View>

              <Text style={styles.label}>Pincode</Text>
              <TextInput
                style={styles.input}
                placeholder="6-digit pincode"
                placeholderTextColor="#999999"
                value={pincode}
                onChangeText={setPincode}
                keyboardType="number-pad"
                maxLength={6}
              />
            </View>
          ) : null}
        </View>

        <TouchableOpacity
          style={[styles.saveButton, saving && styles.disabledButton]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.85}
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.saveButtonText}>Save Details</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={onLogout}
          activeOpacity={0.8}
        >
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default ProfilePage;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8FA',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#ECECF0',
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F5F5F7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1A1A1A',
  },
  topBarSpacer: {
    width: 38,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  banner: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 14,
    borderWidth: 1,
  },
  successBanner: {
    backgroundColor: '#EAF8F1',
    borderColor: '#1BA672',
  },
  errorBanner: {
    backgroundColor: '#FDECEA',
    borderColor: '#D93025',
  },
  bannerText: {
    fontSize: 13,
    fontWeight: '700',
  },
  successBannerText: {
    color: '#137A54',
  },
  errorBannerText: {
    color: '#B3261E',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1A1A1A',
  },
  sectionChevron: {
    fontSize: 18,
    color: '#FF5A1F',
    fontWeight: '700',
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#555555',
    marginTop: 12,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#F5F5F7',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: '#1A1A1A',
    borderWidth: 1,
    borderColor: '#E8E8EE',
  },
  dropdownButton: {
    backgroundColor: '#F5F5F7',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E8E8EE',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownText: {
    fontSize: 14,
    color: '#1A1A1A',
    flex: 1,
  },
  dropdownPlaceholder: {
    color: '#999999',
  },
  dropdownArrow: {
    fontSize: 14,
    color: '#666666',
    marginLeft: 6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    maxHeight: '65%',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1A1A1A',
    marginBottom: 10,
  },
  modalList: {
    flexGrow: 0,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  modalOptionSelected: {
    backgroundColor: '#FFF3EE',
  },
  modalOptionText: {
    fontSize: 15,
    color: '#1A1A1A',
  },
  modalOptionTextSelected: {
    color: '#FF5A1F',
    fontWeight: '700',
  },
  checkMark: {
    color: '#FF5A1F',
    fontSize: 16,
    fontWeight: '800',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  halfField: {
    flex: 1,
  },
  labelChipRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F5F5F7',
    borderWidth: 1,
    borderColor: '#E2E2E8',
  },
  chipSelected: {
    backgroundColor: '#FFF3EE',
    borderColor: '#FF5A1F',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#555555',
  },
  chipTextSelected: {
    color: '#FF5A1F',
    fontWeight: '700',
  },
  saveButton: {
    backgroundColor: '#FF5A1F',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    marginBottom: 12,
  },
  disabledButton: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  logoutButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFD6CE',
  },
  logoutButtonText: {
    color: '#D93025',
    fontSize: 15,
    fontWeight: '700',
  },
});
