import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import ScreenWrapper from '../components/ui/ScreenWrapper';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useTheme } from '../components/ui/ThemeContext';
import { getUserRole, getStreak } from '../storage/preferences';
import { getSessions } from '../database/db';
import { Role } from '../types';

type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

const HomeScreen: React.FC = () => {
  const { colors } = useTheme();
  const navigation = useNavigation<HomeScreenNavigationProp>();
  
  const [role, setRole] = useState<Role | null>(null);
  const [streak, setStreak] = useState<number>(0);
  const [totalSessions, setTotalSessions] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  // Load dashboard stats on screen focus
  useFocusEffect(
    useCallback(() => {
      let isMounted = true;
      
      const loadDashboardData = async () => {
        try {
          const userRole = await getUserRole();
          const currentStreak = await getStreak();
          const sessions = await getSessions();
          
          if (isMounted) {
            setRole(userRole);
            setStreak(currentStreak);
            setTotalSessions(sessions.length);
          }
        } catch (e) {
          console.error('Failed to load home dashboard statistics:', e);
        } finally {
          if (isMounted) setLoading(false);
        }
      };

      loadDashboardData();
      return () => {
        isMounted = false;
      };
    }, [])
  );

  const getGreeting = () => {
    const hrs = new Date().getHours();
    if (hrs < 12) return 'Good Morning 🌅';
    if (hrs < 18) return 'Good Afternoon ☀️';
    return 'Good Evening 🌃';
  };

  const getFormattedRole = (r: Role | null) => {
    if (!r) return 'Developer';
    if (r === 'frontend') return 'Frontend Developer';
    if (r === 'backend') return 'Backend Developer';
    return 'Full Stack Developer';
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScreenWrapper edges={['bottom', 'left', 'right']}>
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Welcome Banner */}
        <View style={[styles.banner, { backgroundColor: colors.primary }]}>
          <View style={styles.bannerContent}>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.welcomeTitle}>{getFormattedRole(role)}</Text>
            <Text style={styles.welcomeSubtitle}>
              Your go-to companion for developer interview prep and practice.
            </Text>
          </View>
          <View style={styles.bannerDecoration}>
            <Ionicons name="rocket-outline" size={48} color="#ffffff50" />
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: colors.card }]}>
            <Ionicons name="flame" size={24} color="#f97316" />
            <Text style={[styles.statNumber, { color: colors.text }]}>{streak}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Day Streak</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card }]}>
            <Ionicons name="calendar-outline" size={24} color={colors.primary} />
            <Text style={[styles.statNumber, { color: colors.text }]}>{totalSessions}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Sessions</Text>
          </View>
        </View>

        {/* Primary CTA */}
        <View style={styles.section}>
          <TouchableOpacity
            style={[styles.primaryCTA, { backgroundColor: colors.primary }]}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('InterviewSetup')}
          >
            <View style={styles.ctaLeft}>
              <View style={styles.ctaIconWrapper}>
                <Ionicons name="play" size={24} color={colors.primary} />
              </View>
              <View>
                <Text style={styles.ctaTitle}>Start Mock Interview</Text>
                <Text style={styles.ctaSubtitle}>Practice timed role-based questions</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#ffffff" />
          </TouchableOpacity>
        </View>

        {/* Grid Navigation Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Actions</Text>
          <View style={styles.gridRow}>
            <TouchableOpacity
              style={[styles.gridCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => navigation.navigate('Practice')}                
              activeOpacity={0.7}
            >
              <View style={[styles.gridIconCircle, { backgroundColor: colors.success + '15' }]}>
                <Ionicons name="book-outline" size={22} color={colors.success} />
              </View>
              <Text style={[styles.gridTitle, { color: colors.text }]}>Practice Topics</Text>
              <Text style={[styles.gridDesc, { color: colors.textSecondary }]}>Browse question lists</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.gridCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => navigation.navigate('InterviewHistory')}
              activeOpacity={0.7}
            >
              <View style={[styles.gridIconCircle, { backgroundColor: colors.accent + '15' }]}>
                <Ionicons name="time-outline" size={22} color={colors.accent} />
              </View>
              <Text style={[styles.gridTitle, { color: colors.text }]}>History</Text>
              <Text style={[styles.gridDesc, { color: colors.textSecondary }]}>Review past answers</Text>
            </TouchableOpacity>
          </View>

          {/* Quick Quiz Card */}
          <TouchableOpacity
            style={[styles.quizCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => navigation.navigate('MainTabs', { screen: 'QuizSetup' } as any)}
          >
            <View style={[styles.quizIconBg, { backgroundColor: colors.primary + '15' }]}>
              <Ionicons name="flash" size={24} color={colors.primary} />
            </View>
            <View style={styles.quizCardText}>
              <Text style={[styles.quizCardTitle, { color: colors.text }]}>Quick Quiz</Text>
              <Text style={[styles.quizCardSubtitle, { color: colors.textSecondary }]}>
                Test your knowledge with multiple choice questions
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>Explore Roles</Text>
          <View style={[styles.gridRow, { marginTop: 12 }]}>
            <TouchableOpacity
              style={[styles.gridCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => navigation.navigate('PremiumPack')}
              activeOpacity={0.7}
            >
              <View style={[styles.gridIconCircle, { backgroundColor: colors.warning + '15' }]}>
                <Ionicons name="star-outline" size={22} color={colors.warning} />
              </View>
              <Text style={[styles.gridTitle, { color: colors.text }]}>Premium Pack</Text>
              <Text style={[styles.gridDesc, { color: colors.textSecondary }]}>Get advanced questions</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.gridCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => navigation.navigate('Progress')}              
              activeOpacity={0.7}
            >
              <View style={[styles.gridIconCircle, { backgroundColor: '#38bdf815' }]}>
                <Ionicons name="analytics-outline" size={22} color="#0284c7" />
              </View>
              <Text style={[styles.gridTitle, { color: colors.text }]}>My Progress</Text>
              <Text style={[styles.gridDesc, { color: colors.textSecondary }]}>Analyze weak categories</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Tip of the Day */}
        <View style={styles.section}>
          <View style={[styles.tipCard, { backgroundColor: colors.tipBackground }]}>
            <View style={styles.tipHeader}>
              <Ionicons name="bulb" size={20} color={colors.warning} />
              <Text style={[styles.tipTitle, { color: colors.tipText }]}>Tip of the Day</Text>
            </View>
            <Text style={[styles.tipText, { color: colors.tipText + 'ef' }]}>
              Practice structural answers using the STAR method (Situation, Task, Action, Result) for behavioral questions, or the component lifecycle & data flow for system design questions.
            </Text>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 16,
    paddingBottom: 40,
    maxWidth: 800,
    width: '100%',
    alignSelf: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Welcome Banner
  banner: {
    marginHorizontal: 20,
    borderRadius: 24,
    padding: 24,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },
  bannerContent: {
    flex: 1,
  },
  greeting: {
    fontSize: 14,
    color: '#e0e7ff',
    marginBottom: 4,
    fontWeight: '500',
  },
  welcomeTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 13,
    color: '#c7d2fe',
    lineHeight: 18,
  },
  bannerDecoration: {
    marginLeft: 12,
  },
  // Stats
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginTop: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '800',
    marginTop: 6,
  },
  statLabel: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: '500',
  },
  // Primary CTA
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 12,
    marginTop: 30,
  },
  primaryCTA: {
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  ctaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ctaIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  ctaTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
  },
  ctaSubtitle: {
    color: '#c7d2fe',
    fontSize: 12,
    marginTop: 2,
  },
  // Grid actions
  gridRow: {
    flexDirection: 'row',
    gap: 12,
  },
  gridCard: {
    flex: 1,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
  },
  gridIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  gridTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 4,
  },
  gridDesc: {
    fontSize: 11,
    lineHeight: 14,
  },
  // Tip Card
  tipCard: {
    borderRadius: 20,
    padding: 18,
  },
  tipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 6,
  },
  tipTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  tipText: {
    fontSize: 13,
    lineHeight: 19,
  },
  quizCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    marginTop: 24,
  },
  quizIconBg: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  quizCardText: {
    flex: 1,
  },
  quizCardTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  quizCardSubtitle: {
    fontSize: 13,
    lineHeight: 18,
  },
});

export default HomeScreen;
