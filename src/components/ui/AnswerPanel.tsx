import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from './ThemeContext';
import { AnswerMode, QuestionAnswer } from '../../types';

interface AnswerPanelProps {
  questionId: string;
  /** Called whenever the user's answer changes */
  onAnswerChange: (answer: QuestionAnswer) => void;
  /** Pre-populate with an existing answer (e.g., when reviewing) */
  initialAnswer?: QuestionAnswer;
  /** If true, only show playback / display (no editing) */
  readOnly?: boolean;
}

const AnswerPanel: React.FC<AnswerPanelProps> = ({
  questionId,
  onAnswerChange,
  initialAnswer,
  readOnly = false,
}) => {
  const { colors } = useTheme();

  const [mode, setMode] = useState<AnswerMode>(initialAnswer?.mode ?? 'none');
  const [textAnswer, setTextAnswer] = useState(initialAnswer?.textAnswer ?? '');

  // --- Mode selection ---
  const selectMode = (newMode: AnswerMode) => {
    if (readOnly) return;

    if (newMode === 'audio') {
      // Audio recording requires a custom development build (not available in Expo Go)
      Alert.alert(
        '🎙️ Coming Soon',
        'Voice recording requires a custom development build.\n\nFor now, use the "Write Answer" option to type your response!',
        [{ text: 'Got it' }]
      );
      return;
    }

    setMode(newMode);
    onAnswerChange({ questionId, mode: newMode });
  };

  // --- Text answer ---
  const handleTextChange = (text: string) => {
    setTextAnswer(text);
    onAnswerChange({ questionId, mode: 'text', textAnswer: text });
  };

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------
  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>

      {/* Mode picker (hidden in read-only mode) */}
      {!readOnly && (
        <View style={styles.modePicker}>
          <TouchableOpacity
            style={[
              styles.modeButton,
              {
                backgroundColor: 'transparent',
                borderColor: colors.border,
                opacity: 0.5,
              },
            ]}
            onPress={() => selectMode('audio')}
          >
            <Ionicons name="mic" size={16} color={colors.textSecondary} />
            <Text style={[styles.modeButtonText, { color: colors.textSecondary }]}>
              Record Voice
            </Text>
            <View style={[styles.comingSoonBadge, { backgroundColor: colors.primary + '20' }]}>
              <Text style={[styles.comingSoonText, { color: colors.primary }]}>Soon</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.modeButton,
              {
                backgroundColor: mode === 'text' ? colors.primary + '20' : 'transparent',
                borderColor: mode === 'text' ? colors.primary : colors.border,
              },
            ]}
            onPress={() => selectMode('text')}
          >
            <Ionicons name="create" size={16} color={mode === 'text' ? colors.primary : colors.textSecondary} />
            <Text style={[styles.modeButtonText, { color: mode === 'text' ? colors.primary : colors.textSecondary }]}>
              Write Answer
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ---- TEXT MODE ---- */}
      {mode === 'text' && (
        <View style={styles.textContent}>
          {readOnly ? (
            <Text style={[styles.readOnlyText, { color: colors.text }]}>
              {textAnswer || 'No written answer provided.'}
            </Text>
          ) : (
            <>
              <TextInput
                style={[
                  styles.textInput,
                  { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
                ]}
                placeholder="Type your answer here..."
                placeholderTextColor={colors.textSecondary}
                multiline
                value={textAnswer}
                onChangeText={handleTextChange}
                textAlignVertical="top"
              />
              <Text style={[styles.charCount, { color: colors.textSecondary }]}>
                {textAnswer.length} chars
              </Text>
            </>
          )}
        </View>
      )}

      {/* ---- NONE MODE (prompt) ---- */}
      {mode === 'none' && !readOnly && (
        <Text style={[styles.promptText, { color: colors.textSecondary }]}>
          Choose how you'd like to answer 👆
        </Text>
      )}

      {mode === 'none' && readOnly && (
        <Text style={[styles.promptText, { color: colors.textSecondary }]}>
          No answer was recorded for this question.
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginTop: 12,
  },
  modePicker: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  modeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  modeButtonText: {
    fontSize: 13,
    fontWeight: '700',
  },
  comingSoonBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 6,
    marginLeft: 2,
  },
  comingSoonText: {
    fontSize: 9,
    fontWeight: '800',
  },
  // Text
  textContent: {
    gap: 6,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    lineHeight: 20,
    minHeight: 100,
  },
  charCount: {
    fontSize: 11,
    textAlign: 'right',
  },
  readOnlyText: {
    fontSize: 14,
    lineHeight: 20,
  },
  promptText: {
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 8,
  },
});

export default AnswerPanel;
