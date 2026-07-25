import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from './ThemeContext';
import { Question } from '../../types';
import Badge from './Badge';
import { Ionicons } from '@expo/vector-icons';
import Button from './Button';

interface QuestionCardProps {
  question: Question;
  showModelAnswerOption?: boolean;
  isPremiumLocked?: boolean;
  onUnlockPremium?: () => void;
}

const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  showModelAnswerOption = false,
  isPremiumLocked = false,
  onUnlockPremium,
}) => {
  const { colors, isDark } = useTheme();
  const [showHintIndex, setShowHintIndex] = useState<number>(-1);
  const [showModelAnswer, setShowModelAnswer] = useState<boolean>(false);

  const handleNextHint = () => {
    if (showHintIndex < question.hints.length - 1) {
      setShowHintIndex((prev) => prev + 1);
    }
  };

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {/* Header Info */}
      <View style={styles.header}>
        <Badge label={question.category} type="category" />
        <Badge label={question.difficulty} type="difficulty" difficulty={question.difficulty} />
      </View>

      {/* Main Question Text */}
      <ScrollView style={styles.questionScroll} showsVerticalScrollIndicator={false}>
        {isPremiumLocked ? (
          <View style={styles.lockedContainer}>
            <Ionicons name="lock-closed" size={48} color={colors.primary} />
            <Text style={[styles.lockedTitle, { color: colors.text }]}>Premium Question</Text>
            <Text style={[styles.lockedDesc, { color: colors.textSecondary }]}>
              Unlock the Premium Pack to view advanced questions, model answer structures, and system design basics.
            </Text>
            <Button title="Unlock Premium" onPress={onUnlockPremium || (() => {})} style={styles.unlockButton} />
          </View>
        ) : (
          <>
            <Text style={[styles.questionText, { color: colors.text }]}>{question.question}</Text>

            {/* Hints Section */}
            {question.hints && question.hints.length > 0 && (
              <View style={[styles.hintsContainer, { borderColor: colors.border }]}>
                <View style={styles.hintsHeader}>
                  <Ionicons name="bulb-outline" size={18} color={colors.warning} />
                  <Text style={[styles.hintsTitle, { color: colors.text }]}>Hints</Text>
                </View>
                
                {showHintIndex >= 0 && (
                  <View style={styles.hintsList}>
                    {question.hints.slice(0, showHintIndex + 1).map((hint, idx) => (
                      <View key={idx} style={styles.hintRow}>
                        <Text style={[styles.hintBullet, { color: colors.warning }]}>•</Text>
                        <Text style={[styles.hintText, { color: colors.textSecondary }]}>{hint}</Text>
                      </View>
                    ))}
                  </View>
                )}

                {showHintIndex < question.hints.length - 1 && (
                  <TouchableOpacity
                    style={[styles.hintButton, { backgroundColor: isDark ? '#334155' : '#f1f5f9' }]}
                    onPress={handleNextHint}
                  >
                    <Text style={[styles.hintButtonText, { color: colors.primary }]}>
                      {showHintIndex === -1 ? 'Show First Hint' : 'Show Next Hint'}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            )}

            {/* Model Answer Option */}
            {showModelAnswerOption && (
              <View style={[styles.modelAnswerContainer, { borderColor: colors.border }]}>
                <TouchableOpacity
                  style={styles.modelAnswerHeader}
                  onPress={() => setShowModelAnswer(!showModelAnswer)}
                  activeOpacity={0.7}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Ionicons name="checkmark-done" size={18} color={colors.success} />
                    <Text style={[styles.modelAnswerTitle, { color: colors.text }]}>Model Answer</Text>
                  </View>
                  <Ionicons
                    name={showModelAnswer ? 'chevron-up' : 'chevron-down'}
                    size={20}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>

                {showModelAnswer && (
                  <Text style={[styles.modelAnswerText, { color: colors.textSecondary }]}>
                    {question.modelAnswer}
                  </Text>
                )}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  questionScroll: {
    flex: 1,
  },
  questionText: {
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 28,
    marginBottom: 24,
  },
  hintsContainer: {
    marginTop: 10,
    borderTopWidth: 1,
    paddingTop: 16,
    marginBottom: 16,
  },
  hintsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  hintsTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  hintsList: {
    marginBottom: 12,
    gap: 8,
  },
  hintRow: {
    flexDirection: 'row',
    paddingLeft: 4,
  },
  hintBullet: {
    fontSize: 14,
    marginRight: 6,
  },
  hintText: {
    fontSize: 14,
    lineHeight: 20,
    flex: 1,
  },
  hintButton: {
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hintButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
  modelAnswerContainer: {
    marginTop: 10,
    borderTopWidth: 1,
    paddingTop: 16,
    marginBottom: 16,
  },
  modelAnswerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  modelAnswerTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  modelAnswerText: {
    fontSize: 14,
    lineHeight: 21,
    marginTop: 12,
  },
  lockedContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    textAlign: 'center',
  },
  lockedTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 16,
    marginBottom: 8,
  },
  lockedDesc: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  unlockButton: {
    width: '80%',
  },
});

export default QuestionCard;
