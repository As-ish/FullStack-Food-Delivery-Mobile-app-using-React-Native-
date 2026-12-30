import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const CategoryList = ({ categories, selectedCategory, onSelectCategory }) => {
  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {categories.map(category => {
          const isActive = category.id === selectedCategory;
          return (
            <TouchableOpacity
              key={category.id}
              style={[styles.chip, isActive && styles.activeChip]}
              onPress={() => onSelectCategory(category.id)}
              activeOpacity={0.8}
            >
              <Text style={styles.emoji}>{category.emoji}</Text>
              <Text style={[styles.label, isActive && styles.activeLabel]}>
                {category.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default CategoryList;

const styles = StyleSheet.create({
  wrapper: {
    marginVertical: 8,
  },
  scrollContent: {
    paddingHorizontal: 18,
    gap: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#ECECEC',
    marginRight: 10,
  },
  activeChip: {
    backgroundColor: '#FF5A1F',
    borderColor: '#FF5A1F',
  },
  emoji: {
    fontSize: 15,
    marginRight: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
  },
  activeLabel: {
    color: '#FFFFFF',
  },
});
