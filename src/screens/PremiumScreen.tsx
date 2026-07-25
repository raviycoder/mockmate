import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Alert, ScrollView } from 'react-native';
import ScreenWrapper from '../components/ui/ScreenWrapper';
import { useTheme } from '../components/ui/ThemeContext';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Button from '../components/ui/Button';

const BENEFITS = [
  {
    icon: 'star',
    title: 'Advanced Developer Questions',
    desc: 'Deep-dive questions for senior roles, custom libraries, frameworks, and system quirks.',
    color: '#fbbf24',
  },
  {
    icon: 'git-network',
    title: 'System Design Basics',
    desc: 'Prepare for scalability, database sharding, load balancing, caching, and network protocol interviews.',
    color: '#818cf8',
  },
  {
    icon: 'document-text',
    title: 'Model Answer Structures',
    desc: 'Unlock detailed, structured templates showing exactly how to phrase and structure answers.',
    color: '#34d399',
  },
  {
    icon: 'shield-checkmark',
    title: 'No Ads & Full Offline Sync',
    desc: 'Zero distractions. Practice offline with automatic local storage and SQLite history syncing.',
    color: '#60a5fa',
  },
  {
    icon: 'heart',
    title: 'Lifetime Access & Free Updates',
    desc: 'Pay once, own forever. Receive all future question packs and features at no additional charge.',
    color: '#f87171',
  },
];

const PremiumScreen: React.FC = () => {
  const { colors } = useTheme();
  const navigation = useNavigation();

  const handleUnlock = () => {
    Alert.alert(
      'Coming Soon',
      'In-app purchases are not enabled in this offline MVP version. We will support lifetime unlocks soon!',
      [{ text: 'Sounds Good!' }]
    );
  };

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="close" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Premium Pack</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* Hero Banner */}
          <View style={[styles.hero, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.starWrapper}>
              <Ionicons name="sparkles" size={48} color="#fbbf24" />
            </View>
            <Text style={[styles.heroTitle, { color: colors.text }]}>Unlock Lifetime Access</Text>
            <Text style={[styles.heroSubtitle, { color: colors.textSecondary }]}>
              Accelerate your preparation and crack your dream tech role with MockMate Premium.
            </Text>
          </View>

          {/* Benefits List */}
          <View style={styles.benefitsList}>
            {BENEFITS.map((benefit, index) => (
              <View key={index} style={styles.benefitRow}>
                <View style={[styles.benefitIconCircle, { backgroundColor: benefit.color + '15' }]}>
                  <Ionicons name={benefit.icon as any} size={22} color={benefit.color} />
                </View>
                <View style={styles.benefitText}>
                  <Text style={[styles.benefitTitle, { color: colors.text }]}>{benefit.title}</Text>
                  <Text style={[styles.benefitDesc, { color: colors.textSecondary }]}>{benefit.desc}</Text>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>

        {/* Footer Unlock CTA */}
        <View style={styles.footer}>
          <View style={styles.priceRow}>
            <Text style={[styles.priceVal, { color: colors.text }]}>$9.99</Text>
            <Text style={[styles.priceLabel, { color: colors.textSecondary }]}>One-time purchase</Text>
          </View>
          <Button title="Unlock Lifetime Access" onPress={handleUnlock} style={styles.unlockButton} />
        </View>
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  scrollContent: {
    paddingBottom: 24,
  },
  hero: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 6,
    elevation: 1,
  },
  starWrapper: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fbbf2415',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
    paddingHorizontal: 12,
  },
  benefitsList: {
    gap: 20,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  benefitIconCircle: {
    width: 46,
    height: 46,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  benefitText: {
    flex: 1,
  },
  benefitTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  benefitDesc: {
    fontSize: 12,
    lineHeight: 16,
  },
  footer: {
    paddingBottom: 40,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'transparent', // can use theme colors if needed
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  priceRow: {
    justifyContent: 'center',
  },
  priceVal: {
    fontSize: 24,
    fontWeight: '900',
  },
  priceLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },
  unlockButton: {
    flex: 1,
  },
});

export default PremiumScreen;
