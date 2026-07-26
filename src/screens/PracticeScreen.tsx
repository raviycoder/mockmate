import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import ScreenWrapper from '../components/ui/ScreenWrapper';
import { useTheme } from '../components/ui/ThemeContext';
import { getUserRole } from '../storage/preferences';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import questionsData from '../data/questions.json';
import { Question, QuestionAnswer, Role } from '../types';
import Badge from '../components/ui/Badge';
import AnswerPanel from '../components/ui/AnswerPanel';
import { Ionicons } from '@expo/vector-icons';

type PracticeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

const PracticeScreen: React.FC = () => {
  const { colors } = useTheme();
  const navigation = useNavigation<PracticeScreenNavigationProp>();
  const [role, setRole] = useState<Role>('frontend');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [expandedQuestionId, setExpandedQuestionId] = useState<string | null>(null);
  // Local practice answers (not saved to DB — just for this session)
  const [practiceAnswers, setPracticeAnswers] = useState<Record<string, QuestionAnswer>>({});

  useFocusEffect(
    useCallback(() => {
      const loadUserRole = async () => {
        const userRole = await getUserRole();
        if (userRole) {
          setRole(userRole);
        }
      };
      loadUserRole();
    }, [])
  );

  // Filter questions based on user's role
  const getFilteredQuestions = (): Question[] => {
    return (questionsData as Question[]).filter((q) => {
      if (role === 'fullstack') return true; // Fullstack sees everything
      return q.role === role;
    });
  };

  // Extract unique categories based on filtered questions
  const getCategories = (): string[] => {
    const questions = getFilteredQuestions();
    const categoriesSet = new Set(questions.map((q) => q.category));
    return Array.from(categoriesSet);
  };

  const categories = getCategories();

  // Set default category when categories load
  React.useEffect(() => {
    if (categories.length > 0 && !selectedCategory) {
      setSelectedCategory(categories[0]);
    }
  }, [categories]);

  const activeQuestions = getFilteredQuestions().filter(
    (q) => q.category === selectedCategory
  );

  const handleQuestionPress = (item: Question) => {
    if (item.isPremium) {
      navigation.navigate('PremiumPack');
    } else {
      setExpandedQuestionId(expandedQuestionId === item.id ? null : item.id);
    }
  };

  return (
    <ScreenWrapper>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        {/* Header with back button */}
        <View style={[styles.screenHeader, { borderBottomColor: colors.border }]}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.screenHeaderTitle, { color: colors.text }]}>Practice Topics</Text>
          <View style={styles.backBtn} />
        </View>

        {/* Category Tabs */}
        <View style={[styles.tabsWrapper, { borderBottomColor: colors.border }]}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
            {categories.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <TouchableOpacity
                  key={category}
                  style={[
                    styles.tab,
                    {
                      borderBottomColor: isActive ? colors.primary : 'transparent',
                      borderBottomWidth: isActive ? 3 : 0,
                    },
                  ]}
                  onPress={() => {
                    setSelectedCategory(category);
                    setExpandedQuestionId(null);
                  }}
                >
                  <Text
                    style={[
                      styles.tabText,
                      {
                        color: isActive ? colors.primary : colors.textSecondary,
                        fontWeight: isActive ? '800' : '600',
                      },
                    ]}
                  >
                    {category}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Questions list */}
        <FlatList
          data={activeQuestions}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets={true}
          renderItem={({ item }) => {
            const isExpanded = expandedQuestionId === item.id;
            return (
              <View
                style={[
                  styles.questionItem,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                  },
                ]}
              >
                <TouchableOpacity
                  style={styles.questionHeader}
                  onPress={() => handleQuestionPress(item)}
                  activeOpacity={0.7}
                >
                  <View style={styles.headerText}>
                    <View style={styles.badgeRow}>
                      <Badge label={item.difficulty} type="difficulty" difficulty={item.difficulty} />
                      {item.isPremium && (
                        <View style={[styles.premiumBadge, { backgroundColor: '#f59e0b20' }]}>
                          <Ionicons name="sparkles" size={10} color="#f59e0b" style={{ marginRight: 3 }} />
                          <Text style={styles.premiumBadgeText}>PREMIUM</Text>
                        </View>
                      )}
                    </View>
                    <Text style={[styles.questionTitle, { color: colors.text }]}>{item.question}</Text>
                  </View>
                  {item.isPremium ? (
                    <Ionicons name="lock-closed" size={20} color="#f59e0b" />
                  ) : (
                    <Ionicons
                      name={isExpanded ? 'chevron-up' : 'chevron-down'}
                      size={20}
                      color={colors.textSecondary}
                    />
                  )}
                </TouchableOpacity>

                {isExpanded && !item.isPremium && (
                  <View style={[styles.questionDetails, { borderTopColor: colors.border }]}>
                    {/* Hints */}
                    <View style={styles.detailSection}>
                      <Text style={[styles.sectionHeading, { color: colors.text }]}>Hints</Text>
                      {item.hints.map((hint, idx) => (
                        <View key={idx} style={styles.hintRow}>
                          <Text style={[styles.bullet, { color: colors.primary }]}>•</Text>
                          <Text style={[styles.detailText, { color: colors.textSecondary }]}>{hint}</Text>
                        </View>
                      ))}
                    </View>

                    {/* Model Answer */}
                    <View style={[styles.detailSection, { marginTop: 14 }]}>
                      <Text style={[styles.sectionHeading, { color: colors.text }]}>Model Answer</Text>
                      <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                        {item.modelAnswer}
                      </Text>
                    </View>

                    {/* Answer Panel — practice your answer */}
                    <View style={[styles.detailSection, { marginTop: 14 }]}>
                      <Text style={[styles.sectionHeading, { color: colors.text }]}>Practice Your Answer</Text>
                      <AnswerPanel
                        questionId={item.id}
                        initialAnswer={practiceAnswers[item.id]}
                        onAnswerChange={(answer) =>
                          setPracticeAnswers((prev) => ({ ...prev, [answer.questionId]: answer }))
                        }
                      />
                    </View>
                  </View>
                )}
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="book-outline" size={48} color={colors.textSecondary} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                No questions found for this category.
              </Text>
            </View>
          }
        />
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  screenHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  screenHeaderTitle: { fontSize: 18, fontWeight: '700' },
  tabsWrapper: {
    borderBottomWidth: 1,
  },
  tabsScroll: {
    paddingHorizontal: 20,
    maxWidth: 800,
    width: '100%',
    alignSelf: 'center',
  },
  tab: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginRight: 8,
  },
  tabText: {
    fontSize: 15,
  },
  listContent: {
    padding: 20,
    paddingBottom: 40,
    gap: 16,
    maxWidth: 800,
    width: '100%',
    alignSelf: 'center',
  },
  questionItem: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  questionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  headerText: {
    flex: 1,
    paddingRight: 12,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 6,
  },
  premiumBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  premiumBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#f59e0b',
  },
  questionTitle: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
  },
  questionDetails: {
    borderTopWidth: 1,
    padding: 16,
  },
  detailSection: {},
  sectionHeading: {
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  hintRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  bullet: {
    fontSize: 14,
    marginRight: 6,
    fontWeight: 'bold',
  },
  detailText: {
    fontSize: 14,
    lineHeight: 20,
    flex: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 15,
    marginTop: 12,
  },
});

export default PracticeScreen;
