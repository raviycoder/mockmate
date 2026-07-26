import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Dimensions,
  TouchableOpacity,
} from "react-native";
import ScreenWrapper from "./src/components/ui/ScreenWrapper";
import { useTheme } from "./src/components/ui/ThemeContext";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { getSessions, getWeakTopics } from "./src/database/db";
import { getStreak } from "./src/storage/preferences";
import { InterviewSession, WeakTopic } from "./src/types";
import { RootStackParamList } from "./src/navigation/types";
import { Ionicons } from "@expo/vector-icons";
import questionsData from "./src/data/questions.json";

const { width } = Dimensions.get("window");

const ProgressScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [sessions, setSessions] = useState<InterviewSession[]>([]);
  const [weakTopics, setWeakTopics] = useState<WeakTopic[]>([]);
  const [streak, setStreak] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;

      const loadProgressData = async () => {
        try {
          const dbSessions = await getSessions();
          const dbWeakTopics = await getWeakTopics();
          const currentStreak = await getStreak();

          if (isMounted) {
            setSessions(dbSessions);
            setWeakTopics(dbWeakTopics);
            setStreak(currentStreak);
          }
        } catch (e) {
          console.error("Failed to load progress details:", e);
        } finally {
          if (isMounted) setLoading(false);
        }
      };

      loadProgressData();
      return () => {
        isMounted = false;
      };
    }, []),
  );

  // Compute question stats
  const getPracticedCount = () => {
    const ids = new Set<string>();
    sessions.forEach((s) => s.questionIds.forEach((id) => ids.add(id)));
    return ids.size;
  };

  const getAvgScore = () => {
    if (sessions.length === 0) return 0;
    const totalScore = sessions.reduce((acc, s) => acc + s.score, 0);
    return Math.round(totalScore / sessions.length);
  };

  const getCategoryStats = () => {
    const stats: Record<string, { total: number; practiced: number }> = {};
    const practicedIds = new Set<string>();
    sessions.forEach((s) =>
      s.questionIds.forEach((id) => practicedIds.add(id)),
    );

    // Categorize questions
    questionsData.forEach((q) => {
      if (!stats[q.category]) {
        stats[q.category] = { total: 0, practiced: 0 };
      }
      stats[q.category].total += 1;
      if (practicedIds.has(q.id)) {
        stats[q.category].practiced += 1;
      }
    });

    return Object.entries(stats).map(([category, item]) => ({
      category,
      percentage: item.total > 0 ? (item.practiced / item.total) * 100 : 0,
      practiced: item.practiced,
      total: item.total,
    }));
  };

  const categoryStats = getCategoryStats();
  const practicedCount = getPracticedCount();
  const avgScore = getAvgScore();

  if (loading) {
    return (
      <View
        style={[
          styles.loadingContainer,
          { backgroundColor: colors.background },
        ]}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScreenWrapper edges={["bottom", "left", "right"]}>
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Core Stats Overview */}
        <View style={styles.metricsRow}>
          <View style={[styles.metricCard, { backgroundColor: colors.card }]}>
            <View
              style={[
                styles.iconCircle,
                { backgroundColor: colors.primary + "15" },
              ]}
            >
              <Ionicons name="checkbox" size={24} color={colors.primary} />
            </View>
            <Text style={[styles.metricNumber, { color: colors.text }]}>
              {sessions.length}
            </Text>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
              Interviews Done
            </Text>
          </View>

          <View style={[styles.metricCard, { backgroundColor: colors.card }]}>
            <View style={[styles.iconCircle, { backgroundColor: "#10b98115" }]}>
              <Ionicons name="help-circle" size={24} color="#10b981" />
            </View>
            <Text style={[styles.metricNumber, { color: colors.text }]}>
              {practicedCount}
            </Text>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
              Questions Met
            </Text>
          </View>
        </View>

        <View style={[styles.metricsRow, { marginTop: 12 }]}>
          <View style={[styles.metricCard, { backgroundColor: colors.card }]}>
            <View style={[styles.iconCircle, { backgroundColor: "#f59e0b15" }]}>
              <Ionicons name="flame" size={24} color="#f59e0b" />
            </View>
            <Text style={[styles.metricNumber, { color: colors.text }]}>
              {streak}d
            </Text>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
              Active Streak
            </Text>
          </View>

          <View style={[styles.metricCard, { backgroundColor: colors.card }]}>
            <View style={[styles.iconCircle, { backgroundColor: "#8b5cf615" }]}>
              <Ionicons name="ribbon" size={24} color="#8b5cf6" />
            </View>
            <Text style={[styles.metricNumber, { color: colors.text }]}>
              {avgScore}%
            </Text>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
              Avg Session Score
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[
            styles.actionButton,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
          onPress={() => navigation.navigate("InterviewHistory")}
        >
          <Ionicons name="time" size={24} color={colors.primary} />
          <Text style={[styles.actionButtonText, { color: colors.text }]}>
            Interview History
          </Text>
          <Ionicons
            name="chevron-forward"
            size={20}
            color={colors.textSecondary}
            style={{ marginLeft: "auto" }}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionButton,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
          onPress={() => navigation.navigate("QuizHistory")}
        >
          <Ionicons name="flash" size={24} color={colors.primary} />
          <Text style={[styles.actionButtonText, { color: colors.text }]}>
            Quiz History
          </Text>
          <Ionicons
            name="chevron-forward"
            size={20}
            color={colors.textSecondary}
            style={{ marginLeft: "auto" }}
          />
        </TouchableOpacity>

        {/* Weak Topics Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Focus Areas (Need Work)
          </Text>
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            {weakTopics.length > 0 ? (
              weakTopics.map((topic, index) => (
                <View
                  key={topic.category}
                  style={[
                    styles.weakTopicRow,
                    {
                      borderBottomWidth:
                        index === weakTopics.length - 1 ? 0 : 1,
                      borderBottomColor: colors.border,
                    },
                  ]}
                >
                  <View style={styles.weakTopicLeft}>
                    <Ionicons
                      name="alert-circle-outline"
                      size={20}
                      color={colors.danger}
                    />
                    <Text
                      style={[styles.weakTopicName, { color: colors.text }]}
                    >
                      {topic.category}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.weakTopicBadge,
                      { backgroundColor: colors.danger + "15" },
                    ]}
                  >
                    <Text
                      style={[
                        styles.weakTopicBadgeText,
                        { color: colors.danger },
                      ]}
                    >
                      {topic.count} {topic.count === 1 ? "flag" : "flags"}
                    </Text>
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.emptyFocusArea}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={40}
                  color={colors.success}
                />
                <Text
                  style={[
                    styles.emptyFocusText,
                    { color: colors.textSecondary },
                  ]}
                >
                  Awesome! You haven't flagged any topics for extra practice
                  yet.
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Category Breakdown (Simple Bars) */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Coverage by Category
          </Text>
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            {categoryStats.map((stat) => (
              <View key={stat.category} style={styles.barRow}>
                <View style={styles.barLabelRow}>
                  <Text style={[styles.barLabel, { color: colors.text }]}>
                    {stat.category}
                  </Text>
                  <Text
                    style={[
                      styles.barFraction,
                      { color: colors.textSecondary },
                    ]}
                  >
                    {stat.practiced}/{stat.total}
                  </Text>
                </View>

                {/* Progress bar tracks */}
                <View
                  style={[
                    styles.progressBarTrack,
                    { backgroundColor: isDark ? "#334155" : "#f1f5f9" },
                  ]}
                >
                  <View
                    style={[
                      styles.progressBarFill,
                      {
                        backgroundColor: colors.primary,
                        width: `${stat.percentage}%`,
                      },
                    ]}
                  />
                </View>
              </View>
            ))}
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
    padding: 20,
    paddingBottom: 40,
    maxWidth: 800,
    width: "100%",
    alignSelf: "center",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  metricsRow: {
    flexDirection: "row",
    gap: 12,
  },
  metricCard: {
    flex: 1,
    borderRadius: 22,
    padding: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  metricNumber: {
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 2,
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: "600",
    textAlign: "center",
  },
  section: {
    marginTop: 24,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 16,
    gap: 12,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: "700",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 12,
  },
  card: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 16,
  },
  // Weak topics row
  weakTopicRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
  },
  weakTopicLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  weakTopicName: {
    fontSize: 15,
    fontWeight: "600",
  },
  weakTopicBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  weakTopicBadgeText: {
    fontSize: 11,
    fontWeight: "700",
  },
  emptyFocusArea: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 20,
  },
  emptyFocusText: {
    fontSize: 14,
    textAlign: "center",
    marginTop: 10,
    lineHeight: 18,
    paddingHorizontal: 20,
  },
  // Coverage Bars
  barRow: {
    marginBottom: 16,
  },
  barLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  barLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  barFraction: {
    fontSize: 12,
    fontWeight: "600",
  },
  progressBarTrack: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 4,
  },
});

export default ProgressScreen;
