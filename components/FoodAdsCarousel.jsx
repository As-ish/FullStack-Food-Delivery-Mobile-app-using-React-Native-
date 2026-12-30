import React, { useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH - 36;

const FoodAdsCarousel = ({ ads, onSelectCategory }) => {
  const scrollRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!ads || ads.length <= 1) {
      return;
    }

    const timer = setInterval(() => {
      setActiveIndex(prev => {
        const next = (prev + 1) % ads.length;
        if (scrollRef.current) {
          scrollRef.current.scrollTo({
            x: next * CARD_WIDTH,
            animated: true,
          });
        }
        return next;
      });
    }, 3000);

    return () => clearInterval(timer);
  }, [ads]);

  const handleMomentumEnd = event => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / CARD_WIDTH);
    if (index >= 0 && index < ads.length) {
      setActiveIndex(index);
    }
  };

  if (!ads || ads.length === 0) {
    return null;
  }

  return (
    <View style={styles.wrapper}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleMomentumEnd}
        style={styles.scroll}
      >
        {ads.map(ad => (
          <TouchableOpacity
            key={ad.id}
            style={[styles.card, { backgroundColor: ad.bg }]}
            onPress={() => onSelectCategory(ad.category)}
            activeOpacity={0.9}
          >
            <View style={styles.left}>
              <View style={[styles.badge, { backgroundColor: ad.accent }]}>
                <Text style={styles.badgeText}>{ad.discount}</Text>
              </View>
              <Text style={styles.title}>{ad.title}</Text>
              <Text style={styles.subtitle} numberOfLines={2}>
                {ad.subtitle}
              </Text>
              <View style={styles.codeChip}>
                <Text style={styles.codeText}>Code: {ad.code}</Text>
              </View>
            </View>
            <Image
              source={{ uri: ad.image }}
              style={styles.image}
              resizeMode="cover"
            />
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.dotsRow}>
        {ads.map((ad, idx) => (
          <View
            key={ad.id}
            style={[
              styles.dot,
              idx === activeIndex ? styles.dotActive : styles.dotInactive,
            ]}
          />
        ))}
      </View>
    </View>
  );
};

export default FoodAdsCarousel;

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 8,
    marginBottom: 12,
    paddingHorizontal: 18,
  },
  scroll: {
    width: CARD_WIDTH,
  },
  card: {
    width: CARD_WIDTH,
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  left: {
    flex: 1,
    paddingRight: 12,
  },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 8,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
  },
  subtitle: {
    color: '#DCDCDC',
    fontSize: 12,
    marginTop: 4,
    marginBottom: 10,
  },
  codeChip: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  codeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  image: {
    width: 104,
    height: 104,
    borderRadius: 16,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  dot: {
    height: 6,
    borderRadius: 3,
    marginHorizontal: 3,
  },
  dotActive: {
    width: 18,
    backgroundColor: '#FF5A1F',
  },
  dotInactive: {
    width: 6,
    backgroundColor: '#D0D0D0',
  },
});
