import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  TextInput,
  TouchableOpacity,
  Text,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { FridgeDoor } from '../components/FridgeDoor';
import { PostIt } from '../components/PostIt';
import { useChores } from '../hooks/useChores';
import { Colors, Typography, Borders, Shadows } from '../constants/theme';

const HOUSEHOLD_ID = process.env.EXPO_PUBLIC_HOUSEHOLD_ID ?? '';

export function ChoresScreen() {
  const { chores, loading, toggle, add, remove } = useChores(HOUSEHOLD_ID);
  const [inputText, setInputText] = useState('');

  const handleAdd = async () => {
    const title = inputText.trim();
    if (!title) return;
    setInputText('');
    try {
      await add(title);
    } catch {
      Alert.alert('Error', 'Could not add chore.');
    }
  };

  const handleLongPress = (id: string, title: string) => {
    Alert.alert('Delete chore?', `"${title}"`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => remove(id) },
    ]);
  };

  const rotations = [-3, 2, -1, 3, -2, 1, -4, 2];
  const incomplete = chores.filter(c => !c.is_complete);
  const complete = chores.filter(c => c.is_complete);
  const ordered = [...incomplete, ...complete];

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <FridgeDoor
        isEmpty={!loading && chores.length === 0}
        emptyMessage={'No chores!\nEnjoy the peace.'}
      >
        {loading ? (
          <ActivityIndicator size="large" color={Colors.stroke} style={{ marginTop: 40 }} />
        ) : (
          ordered.map((chore, i) => (
            <PostIt
              key={chore.id}
              type="chore"
              title={chore.title}
              isComplete={chore.is_complete}
              rotation={rotations[i % rotations.length]}
              index={i}
              onPress={() => toggle(chore.id, !chore.is_complete)}
              onLongPress={() => handleLongPress(chore.id, chore.title)}
            />
          ))
        )}
      </FridgeDoor>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="New chore..."
          placeholderTextColor="#AAAAAA"
          value={inputText}
          onChangeText={setInputText}
          onSubmitEditing={handleAdd}
          returnKeyType="done"
        />
        <TouchableOpacity
          style={[styles.addButton, !inputText.trim() && styles.addButtonDisabled]}
          onPress={handleAdd}
          activeOpacity={0.8}
        >
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.fridgeMint,
    padding: 14,
    paddingBottom: 0,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 2,
    gap: 8,
  },
  input: {
    flex: 1,
    fontFamily: Typography.body,
    fontSize: 15,
    color: Colors.stroke,
    backgroundColor: Colors.white,
    borderWidth: Borders.width,
    borderColor: Borders.color,
    borderRadius: Borders.radius,
    paddingHorizontal: 16,
    paddingVertical: 12,
    ...Shadows.postIt,
  },
  addButton: {
    width: 52,
    height: 52,
    backgroundColor: Colors.choreYellow,
    borderWidth: Borders.width,
    borderColor: Borders.color,
    borderRadius: Borders.radius,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.postIt,
  },
  addButtonDisabled: {
    opacity: 0.45,
  },
  addButtonText: {
    fontFamily: Typography.header,
    fontSize: 30,
    color: Colors.stroke,
    lineHeight: 34,
  },
});
