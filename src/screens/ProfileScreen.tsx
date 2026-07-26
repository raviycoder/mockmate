import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import ScreenWrapper from '../components/ui/ScreenWrapper';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../components/ui/ThemeContext';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { getUserRole, resetPreferences, getQuizTimerPreference, setQuizTimerPreference } from '../storage/preferences';
import { clearDatabase, getSessions } from '../database/db';
import { Role } from '../types';

type ProfileScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface SettingItemProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  showChevron?: boolean;
  color?: string;
  onPress?: () => void;
}

const SettingItem: React.FC<SettingItemProps> = ({
  icon,
  label,
  value,
  showChevron = true,
  color,
  onPress,
}) => {
  const { colors } = useTheme();
  const iconColor = color || colors.textSecondary;
  const textColor = color || colors.text;

  return (
    <TouchableOpacity
      style={[styles.menuItem, { borderBottomColor: colors.border + '50' }]}
      onPress={onPress}
      activeOpacity={0.6}
    >
      <View style={styles.menuLeft}>
        <Ionicons name={icon} size={22} color={iconColor} />
        <Text style={[styles.menuLabel, { color: textColor }]} numberOfLines={1}>{label}</Text>
      </View>
      <View style={styles.menuRight}>
        {value && <Text style={[styles.menuValue, { color: colors.textSecondary }]}>{value}</Text>}
        {showChevron && <Ionicons name="chevron-forward" size={18} color={colors.border} />}
      </View>
    </TouchableOpacity>
  );
};

const ProfileScreen: React.FC = () => {
  const { colors, isDark, themePreference, setTheme } = useTheme();
  const navigation = useNavigation<ProfileScreenNavigationProp>();
  
  const [role, setRole] = useState<Role | null>(null);
  const [totalSessions, setTotalSessions] = useState(0);
  const [quizTimer, setQuizTimer] = useState<number>(30);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;
      const loadProfileData = async () => {
        try {
          const userRole = await getUserRole();
          const sessions = await getSessions();
          const timerVal = await getQuizTimerPreference();
          if (isMounted) {
            setRole(userRole);
            setTotalSessions(sessions.length);
            setQuizTimer(timerVal);
          }
        } catch (e) {
          console.error(e);
        } finally {
          if (isMounted) setLoading(false);
        }
      };

      loadProfileData();
      return () => {
        isMounted = false;
      };
    }, [])
  );

  const getFormattedRole = (r: Role | null) => {
    if (!r) return 'Developer';
    if (r === 'frontend') return 'Frontend Developer';
    if (r === 'backend') return 'Backend Developer';
    return 'Full Stack Developer';
  };

  const handleTimerChange = () => {
    Alert.alert(
      'Quiz Question Time Limit',
      'Select time limit per question for Quick Quizzes:',
      [
        { text: '15 seconds', onPress: () => updateTimer(15) },
        { text: '30 seconds (Default)', onPress: () => updateTimer(30) },
        { text: '45 seconds', onPress: () => updateTimer(45) },
        { text: '60 seconds', onPress: () => updateTimer(60) },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const updateTimer = async (secs: number) => {
    setQuizTimer(secs);
    await setQuizTimerPreference(secs);
  };

  const handleResetProgress = () => {
    Alert.alert(
      'Reset All Progress?',
      'This will permanently delete your interview history, weak topics, selected role, and streak. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Everything',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              await clearDatabase();
              await resetPreferences();
              navigation.reset({
                index: 0,
                routes: [{ name: 'Onboarding' }],
              });
            } catch (e) {
              console.error(e);
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleThemeChange = () => {
    Alert.alert(
      'Choose Theme',
      'Select your preferred display theme.',
      [
        { text: 'Light Mode', onPress: () => setTheme('light') },
        { text: 'Dark Mode', onPress: () => setTheme('dark') },
        { text: 'System Default', onPress: () => setTheme('system') },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const getThemeValueLabel = () => {
    if (themePreference === 'light') return 'Light';
    if (themePreference === 'dark') return 'Dark';
    return 'System';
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
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={[styles.avatarCircle, { backgroundColor: colors.primary + '15' }]}>
            <Ionicons name="person" size={48} color={colors.primary} />
          </View>
          <Text style={[styles.userName, { color: colors.text }]}>Developer</Text>
          <Text style={[styles.userEmail, { color: colors.textSecondary }]}>offline-practice@mockmate.app</Text>
          
          <View style={styles.badgeRow}>
            <View style={[styles.badge, { backgroundColor: isDark ? '#475569' : '#e2e8f0' }]}>
              <Ionicons name="ribbon-outline" size={14} color={colors.primary} />
              <Text style={[styles.badgeText, { color: colors.text }]}>{getFormattedRole(role)}</Text>
            </View>
          </View>
        </View>

        {/* Action / Setting Lists */}
        <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>Account Setup</Text>
        <View style={[styles.menuGroup, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <SettingItem
            icon="settings-outline"
            label="Change Target Role"
            value={role ? getFormattedRole(role) : undefined}
            onPress={() => navigation.navigate('RoleSelect')}
          />
          <SettingItem
            icon="star-outline"
            label="Unlock Premium Questions"
            onPress={() => navigation.navigate('PremiumPack')}
          />
        </View>

        <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>Preferences</Text>
        <View style={[styles.menuGroup, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <SettingItem
            icon="color-palette-outline"
            label="App Theme"
            value={getThemeValueLabel()}
            onPress={handleThemeChange}
          />
          <SettingItem
            icon="time-outline"
            label="Quiz Question Time Limit"
            value={`${quizTimer}s / Q`}
            onPress={handleTimerChange}
          />
          <SettingItem
            icon="wallet-outline"
            label="Restore Purchase"
            onPress={() => Alert.alert('Restore Purchases', 'Feature placeholder coming soon!')}
          />
        </View>

        <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>Maintenance</Text>
        <View style={[styles.menuGroup, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <SettingItem
            icon="trash-outline"
            label="Reset All Progress"
            color={colors.danger}
            showChevron={false}
            onPress={handleResetProgress}
          />
        </View>

        <Text style={[styles.version, { color: colors.textSecondary }]}>MockMate v1.0.0 (MVP)</Text>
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
    paddingTop: 20,
    paddingHorizontal: 20,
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
  // Profile Header
  profileHeader: {
    alignItems: 'center',
    paddingBottom: 20,
  },
  avatarCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  userName: {
    fontSize: 20,
    fontWeight: '800',
  },
  userEmail: {
    fontSize: 14,
    marginTop: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    marginTop: 12,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  // Setting sections
  sectionHeader: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    paddingHorizontal: 24,
    marginTop: 24,
    marginBottom: 8,
  },
  menuGroup: {
    marginHorizontal: 20,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 8,
  },
  menuLabel: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
  menuRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  menuValue: {
    fontSize: 13,
    fontWeight: '600',
  },
  version: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: 32,
    fontWeight: '500',
  },
});

export default ProfileScreen;
