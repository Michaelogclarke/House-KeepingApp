import React from 'react';
import { StyleSheet, View, ScrollView, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Borders, Shadows } from '../constants/theme';

interface FridgeDoorProps {
  children: React.ReactNode;
  isEmpty?: boolean;
  emptyMessage?: string;
}

// Colored dot magnets — no emoji, just shapes
const MAGNETS = [
  { color: '#FF4040' },
  { color: '#FFF44F' },
  { color: '#00BFFF' },
  { color: '#7CFC00' },
  { color: '#FF69B4' },
  { color: '#FFA040' },
];

function Magnet({ color }: { color: string }) {
  return (
    <View style={[styles.magnet, { backgroundColor: color }]} />
  );
}

export function FridgeDoor({ children, isEmpty, emptyMessage }: FridgeDoorProps) {
  return (
    <View style={styles.outerFrame}>
      <View style={styles.door}>
        {/* Magnet row */}
        <View style={styles.magnetRow}>
          {MAGNETS.map((m, i) => (
            <Magnet key={i} color={m.color} />
          ))}
        </View>

        {/* Fridge handle */}
        <View style={styles.handle} />

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {isEmpty ? (
            <View style={styles.emptyState}>
              <Ionicons name="add-circle-outline" size={64} color="#CCCCCC" />
              <Text style={styles.emptyText}>
                {emptyMessage ?? 'Nothing here yet!\nTap + to add something.'}
              </Text>
            </View>
          ) : (
            <View style={styles.postItGrid}>{children}</View>
          )}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerFrame: {
    flex: 1,
    borderWidth: 5,
    borderColor: Colors.stroke,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#B0B8C1',
    ...Shadows.postIt,
  },
  door: {
    flex: 1,
    backgroundColor: Colors.fridgeEnamel,
    margin: 6,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'rgba(30,30,30,0.12)',
    overflow: 'hidden',
  },
  magnetRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(30,30,30,0.06)',
  },
  magnet: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: Colors.stroke,
    shadowColor: Colors.black,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  handle: {
    position: 'absolute',
    right: 6,
    top: '35%',
    width: 12,
    height: 72,
    backgroundColor: '#D0D8E0',
    borderWidth: 2,
    borderColor: Colors.stroke,
    borderRadius: 6,
    zIndex: 10,
    shadowColor: Colors.black,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  scrollContent: {
    padding: 12,
    paddingBottom: 32,
  },
  postItGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    paddingTop: 8,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
    gap: 12,
  },
  emptyText: {
    fontFamily: Typography.body,
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    lineHeight: 26,
  },
});
