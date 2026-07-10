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
import { useProjects } from '../hooks/useProjects';
import { Colors, Typography, Borders, Shadows } from '../constants/theme';

const HOUSEHOLD_ID = process.env.EXPO_PUBLIC_HOUSEHOLD_ID ?? '';

export function ProjectsScreen() {
  const { projects, loading, toggle, add, remove } = useProjects(HOUSEHOLD_ID);
  const [inputText, setInputText] = useState('');

  const handleAdd = async () => {
    const title = inputText.trim();
    if (!title) return;
    setInputText('');
    try {
      await add(title);
    } catch {
      Alert.alert('Error', 'Could not add project.');
    }
  };

  const handleLongPress = (id: string, title: string) => {
    Alert.alert('Delete project?', `"${title}"`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => remove(id) },
    ]);
  };

  const rotations = [-2, 3, -1, 2, -3, 1, -4, 3];
  const incomplete = projects.filter(p => !p.is_complete);
  const complete = projects.filter(p => p.is_complete);
  const ordered = [...incomplete, ...complete];

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <FridgeDoor
        isEmpty={!loading && projects.length === 0}
        emptyMessage={'No projects yet!\nAdd one to get started.'}
      >
        {loading ? (
          <ActivityIndicator size="large" color={Colors.stroke} style={{ marginTop: 40 }} />
        ) : (
          ordered.map((project, i) => (
            <PostIt
              key={project.id}
              type="project"
              title={project.title}
              isComplete={project.is_complete}
              rotation={rotations[i % rotations.length]}
              index={i}
              onPress={() => toggle(project.id, !project.is_complete)}
              onLongPress={() => handleLongPress(project.id, project.title)}
            />
          ))
        )}
      </FridgeDoor>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="New project..."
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
    backgroundColor: Colors.projectBlue,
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
