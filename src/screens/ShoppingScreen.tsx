import React from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { FridgeDoor } from '../components/FridgeDoor';
import { PostIt } from '../components/PostIt';
import { useShoppingItems } from '../hooks/useShoppingItems';
import { Colors, Borders, Shadows } from '../constants/theme';

const HOUSEHOLD_ID = process.env.EXPO_PUBLIC_HOUSEHOLD_ID ?? '';

export function ShoppingScreen() {
  const router = useRouter();
  const { items, loading, toggle, remove, clearPurchased } = useShoppingItems(HOUSEHOLD_ID);

  const handleLongPress = (id: string, name: string) => {
    Alert.alert('Remove item?', `"${name}"`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => remove(id) },
    ]);
  };

  const handleClearPurchased = () => {
    const count = items.filter(i => i.is_purchased).length;
    if (count === 0) return;
    Alert.alert('Clear purchased?', `Remove ${count} ticked item${count > 1 ? 's' : ''}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: clearPurchased },
    ]);
  };

  const rotations = [2, -3, 1, -2, 3, -1, 4, -3];
  const unpurchased = items.filter(i => !i.is_purchased);
  const purchased = items.filter(i => i.is_purchased);
  const ordered = [...unpurchased, ...purchased];
  const hasPurchased = purchased.length > 0;

  return (
    <View style={styles.screen}>
      <FridgeDoor
        isEmpty={!loading && items.length === 0}
        emptyMessage={'List is empty!\nTap + to add something.'}
      >
        {loading ? (
          <ActivityIndicator size="large" color={Colors.stroke} style={{ marginTop: 40 }} />
        ) : (
          ordered.map((item, i) => (
            <PostIt
              key={item.id}
              type="shopping"
              title={`${item.name}${item.quantity > 1 ? ` ×${item.quantity}` : ''}`}
              isComplete={item.is_purchased}
              rotation={rotations[i % rotations.length]}
              index={i}
              onPress={() => toggle(item.id, !item.is_purchased)}
              onLongPress={() => handleLongPress(item.id, item.name)}
            />
          ))
        )}
      </FridgeDoor>

      {/* Clear purchased button */}
      {hasPurchased && (
        <TouchableOpacity style={styles.clearButton} onPress={handleClearPurchased} activeOpacity={0.85}>
          <Ionicons name="trash-outline" size={22} color={Colors.stroke} />
        </TouchableOpacity>
      )}

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/add-shopping')}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={30} color={Colors.stroke} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.fridgeMint,
    padding: 14,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.shoppingPink,
    borderWidth: Borders.width,
    borderColor: Colors.stroke,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 5, height: 5 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 8,
  },
  clearButton: {
    position: 'absolute',
    bottom: 24,
    left: 24,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.white,
    borderWidth: Borders.width,
    borderColor: Colors.stroke,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 6,
  },
});
