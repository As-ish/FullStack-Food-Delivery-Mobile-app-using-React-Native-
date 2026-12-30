import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { CATEGORIES, FOOD_ADS, FOOD_ITEMS, LOCATIONS } from './components/data';
import Header from './components/Header.jsx';
import SearchBar from './components/SearchBar.jsx';
import CategoryList from './components/CategoryList.jsx';
import FoodAdsCarousel from './components/FoodAdsCarousel.jsx';
import PromoBanner from './components/PromoBanner.jsx';
import FoodList from './components/FoodList.jsx';
import CartModal from './components/CartModal.jsx';
import OrderTrackingModal from './components/OrderTrackingModal.jsx';
import LocationModal from './components/LocationModal.jsx';
import LoginPage from './components/LoginPage.jsx';
import SignupPage from './components/SignupPage.jsx';
import ProfilePage from './components/ProfilePage.jsx';

const App = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [cart, setCart] = useState({});
  const [cartVisible, setCartVisible] = useState(false);
  const [trackingVisible, setTrackingVisible] = useState(false);
  const [activeOrder, setActiveOrder] = useState(null);
  const [locationVisible, setLocationVisible] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(LOCATIONS[0]);
  const [currentUser, setCurrentUser] = useState(null);
  const [authScreen, setAuthScreen] = useState('login');
  const [profileVisible, setProfileVisible] = useState(false);

  const filteredItems = useMemo(() => {
    return FOOD_ITEMS.filter(item => {
      const matchesCategory =
        selectedCategory === 'all' || item.category === selectedCategory;
      const matchesSearch = item.name
        .toLowerCase()
        .includes(searchQuery.trim().toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory]);

  const cartCount = useMemo(
    () => Object.values(cart).reduce((sum, qty) => sum + qty, 0),
    [cart],
  );

  const cartTotal = useMemo(
    () =>
      FOOD_ITEMS.reduce(
        (sum, item) => sum + item.price * (cart[item.id] || 0),
        0,
      ),
    [cart],
  );

  const handleAddItem = item => {
    setCart(prev => ({
      ...prev,
      [item.id]: (prev[item.id] || 0) + 1,
    }));
  };

  const handleRemoveItem = item => {
    setCart(prev => {
      const current = prev[item.id] || 0;
      if (current <= 1) {
        const next = { ...prev };
        delete next[item.id];
        return next;
      }
      return { ...prev, [item.id]: current - 1 };
    });
  };

  const handlePlaceOrder = orderDetails => {
    setActiveOrder(orderDetails);
    setCart({});
    setCartVisible(false);
    setTrackingVisible(true);
  };

  const handleAuthSuccess = user => {
    setCurrentUser(user);
    setProfileVisible(false);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setProfileVisible(false);
    setAuthScreen('login');
    setCart({});
  };

  if (!currentUser) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
          <StatusBar barStyle="dark-content" backgroundColor="#F8F8FA" />
          {authScreen === 'login' ? (
            <LoginPage
              onLoginSuccess={handleAuthSuccess}
              onGoToSignup={() => setAuthScreen('signup')}
            />
          ) : (
            <SignupPage
              onSignupSuccess={handleAuthSuccess}
              onGoToLogin={() => setAuthScreen('login')}
            />
          )}
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  if (profileVisible) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
          <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
          <ProfilePage
            user={currentUser}
            onUpdateUser={setCurrentUser}
            onBack={() => setProfileVisible(false)}
            onLogout={handleLogout}
          />
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

        <Header
          cartCount={cartCount}
          onOpenCart={() => setCartVisible(true)}
          location={selectedLocation.city}
          onOpenLocations={() => setLocationVisible(true)}
          onOpenProfile={() => setProfileVisible(true)}
        />
        <SearchBar value={searchQuery} onChangeText={setSearchQuery} />

        <ScrollView
          style={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <CategoryList
            categories={CATEGORIES}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />
          <FoodAdsCarousel
            ads={FOOD_ADS}
            onSelectCategory={setSelectedCategory}
          />
          <PromoBanner onPressOrder={() => setSelectedCategory('burger')} />
          <FoodList
            items={filteredItems}
            cart={cart}
            onAdd={handleAddItem}
            onRemove={handleRemoveItem}
          />
        </ScrollView>

        {cartCount > 0 ? (
          <TouchableOpacity
            style={styles.floatingBar}
            onPress={() => setCartVisible(true)}
            activeOpacity={0.9}
          >
            <View>
              <Text style={styles.floatingCount}>
                {cartCount} {cartCount === 1 ? 'ITEM' : 'ITEMS'}
              </Text>
              <Text style={styles.floatingTotal}>₹{cartTotal}</Text>
            </View>
            <Text style={styles.floatingAction}>View Cart →</Text>
          </TouchableOpacity>
        ) : activeOrder ? (
          <TouchableOpacity
            style={styles.trackingBar}
            onPress={() => setTrackingVisible(true)}
            activeOpacity={0.9}
          >
            <Text style={styles.floatingAction}>🛵 Track Your Live Order →</Text>
          </TouchableOpacity>
        ) : null}

        <CartModal
          visible={cartVisible}
          onClose={() => setCartVisible(false)}
          items={FOOD_ITEMS}
          cart={cart}
          onAdd={handleAddItem}
          onRemove={handleRemoveItem}
          onPlaceOrder={handlePlaceOrder}
        />

        <OrderTrackingModal
          visible={trackingVisible}
          onClose={() => setTrackingVisible(false)}
          orderInfo={activeOrder}
          location={selectedLocation.city}
          onCancelOrder={() => setActiveOrder(null)}
        />

        <LocationModal
          visible={locationVisible}
          onClose={() => setLocationVisible(false)}
          locations={LOCATIONS}
          selectedLocation={selectedLocation}
          onSelectLocation={setSelectedLocation}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

export default App;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8F8FA',
  },
  scroll: {
    flex: 1,
  },
  floatingBar: {
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: 18,
    backgroundColor: '#FF5A1F',
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#FF5A1F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  trackingBar: {
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: 18,
    backgroundColor: '#1BA672',
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 14,
    alignItems: 'center',
    elevation: 6,
  },
  floatingCount: {
    color: '#FFE6DC',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  floatingTotal: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  floatingAction: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
});
