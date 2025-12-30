import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Modal,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useUser } from '@/context/UserContext';
import { useLanguage } from '@/context/LanguageContext';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '@/constants/theme';

export default function HomeScreen() {
  const { userProfile } = useUser();
  const { t } = useLanguage();
  const router = useRouter();
  const [showActionMenu, setShowActionMenu] = useState(false);

  const handleFABPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setShowActionMenu(true);
  };

  const handleAction = (action: string) => {
    setShowActionMenu(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    switch (action) {
      case 'post':
        router.push('/create-post');
        break;
      case 'report':
        router.push('/report-issue');
        break;
      case 'carpool':
        // Navigate to resources tab - carpooling
        router.push('/(tabs)/resources');
        break;
      case 'tool':
        // Navigate to resources tab - tools
        router.push('/(tabs)/resources');
        break;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>
            {t.appName}
          </Text>
          <View style={styles.locationRow}>
            <Ionicons name="location" size={14} color={Colors.communityGreen} />
            <Text style={styles.location}>{userProfile?.neighborhood || 'Willow Creek Apts'}</Text>
            <Ionicons name="chevron-down" size={14} color={Colors.textSecondary} />
          </View>
        </View>
        <TouchableOpacity style={styles.notificationButton}>
          <Ionicons name="notifications-outline" size={24} color={Colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>{t.home.title}</Text>

        {/* Urgent Alert */}
        <View style={[styles.card, styles.urgentCard]}>
          <View style={styles.urgentHeader}>
            <Ionicons name="warning" size={20} color={Colors.warmAmber} />
            <Text style={styles.urgentLabel}>{t.home.urgent}:</Text>
          </View>
          <Text style={styles.cardTitle}>Main Gate Broken</Text>
          <Text style={styles.cardDescription}>Maintenance notified.</Text>
        </View>

        {/* AI Suggestion */}
        <View style={[styles.card, styles.suggestionCard]}>
          <View style={styles.suggestionHeader}>
            <Ionicons name="bulb" size={20} color={Colors.communityGreen} />
            <Text style={styles.suggestionLabel}>{t.home.aiSuggestion}:</Text>
          </View>
          <View style={styles.suggestionContent}>
            <Ionicons name="car" size={24} color={Colors.communityGreen} />
            <Text style={styles.suggestionTitle}>Carpool Match!</Text>
          </View>
          <Text style={styles.cardDescription}>
            Based on your schedule, you match with Sarah T. for the 8 AM downtown commute.
          </Text>
        </View>

        {/* Event Card */}
        <View style={styles.card}>
          <View style={styles.eventHeader}>
            <Ionicons name="calendar" size={20} color={Colors.text} />
            <Text style={styles.eventLabel}>{t.home.event}</Text>
          </View>
          <View style={styles.eventContent}>
            <Text style={styles.eventIcon}>🎉</Text>
            <View style={styles.eventDetails}>
              <Text style={styles.cardTitle}>Block Party:</Text>
              <Text style={styles.cardTitle}>Summer Potluck.</Text>
              <Text style={styles.cardDescription}>Saturday, 2 PM.</Text>
            </View>
          </View>
        </View>

        {/* Community Board Section */}
        <Text style={styles.sectionTitle}>{t.home.communityBoard}</Text>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>New Recycling Guidelines</Text>
          <Text style={styles.cardDescription}>
            Updated recycling schedule starting next month. Check your mailbox for details.
          </Text>
          <Text style={styles.timestamp}>Posted 2 hours ago</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Looking for: Tennis Partner</Text>
          <Text style={styles.cardDescription}>
            Anyone interested in playing tennis on weekends? Beginner-friendly!
          </Text>
          <Text style={styles.timestamp}>Posted 5 hours ago</Text>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Action Menu Modal */}
      <Modal
        visible={showActionMenu}
        transparent
        animationType="fade"
        onRequestClose={() => setShowActionMenu(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowActionMenu(false)}>
          <View style={styles.actionMenu}>
            <Text style={styles.actionMenuTitle}>{t.home.quickActions}</Text>

            <TouchableOpacity
              style={styles.actionItem}
              onPress={() => handleAction('post')}
            >
              <View style={[styles.actionIcon, { backgroundColor: Colors.communityGreen }]}>
                <Ionicons name="chatbubble" size={24} color={Colors.white} />
              </View>
              <View style={styles.actionContent}>
                <Text style={styles.actionTitle}>{t.home.createPost}</Text>
                <Text style={styles.actionDescription}>{t.home.shareWithCommunity}</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionItem}
              onPress={() => handleAction('report')}
            >
              <View style={[styles.actionIcon, { backgroundColor: Colors.warmAmber }]}>
                <Ionicons name="warning" size={24} color={Colors.white} />
              </View>
              <View style={styles.actionContent}>
                <Text style={styles.actionTitle}>{t.home.reportIssue}</Text>
                <Text style={styles.actionDescription}>{t.home.aiPoweredDetection}</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionItem}
              onPress={() => handleAction('carpool')}
            >
              <View style={[styles.actionIcon, { backgroundColor: Colors.communityGreen }]}>
                <Ionicons name="car" size={24} color={Colors.white} />
              </View>
              <View style={styles.actionContent}>
                <Text style={styles.actionTitle}>{t.home.offerCarpool}</Text>
                <Text style={styles.actionDescription}>{t.home.helpNeighborsCommute}</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionItem}
              onPress={() => handleAction('tool')}
            >
              <View style={[styles.actionIcon, { backgroundColor: Colors.communityGreenDark }]}>
                <Ionicons name="construct" size={24} color={Colors.white} />
              </View>
              <View style={styles.actionContent}>
                <Text style={styles.actionTitle}>{t.home.shareTool}</Text>
                <Text style={styles.actionDescription}>{t.home.addToToolLibrary}</Text>
              </View>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={handleFABPress}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color={Colors.white} />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  logo: {
    fontSize: Typography.fontSize.xl,
    fontWeight: 'bold',
    color: Colors.text,
  },
  logoHighlight: {
    color: Colors.communityGreen,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.xs,
    gap: 4,
  },
  location: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  notificationButton: {
    padding: Spacing.sm,
  },
  content: {
    flex: 1,
    padding: Spacing.md,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Spacing.md,
    marginTop: Spacing.sm,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.md,
  },
  urgentCard: {
    borderWidth: 2,
    borderColor: Colors.warmAmber,
    backgroundColor: '#FEF3E2',
  },
  urgentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  urgentLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.warmAmber,
  },
  suggestionCard: {
    borderWidth: 2,
    borderColor: Colors.communityGreenLight,
    backgroundColor: '#F0F7F4',
  },
  suggestionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  suggestionLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.communityGreen,
  },
  suggestionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  suggestionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: 'bold',
    color: Colors.text,
  },
  eventHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  eventLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.text,
  },
  eventContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  eventIcon: {
    fontSize: 32,
  },
  eventDetails: {
    flex: 1,
  },
  cardTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  cardDescription: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.sm,
  },
  timestamp: {
    fontSize: Typography.fontSize.xs,
    color: Colors.gray400,
    marginTop: Spacing.sm,
  },
  fab: {
    position: 'absolute',
    right: Spacing.md,
    bottom: Spacing.xl,
    width: 56,
    height: 56,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.communityGreen,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.lg,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  actionMenu: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  actionMenuTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.sm,
    backgroundColor: Colors.background,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 2,
  },
  actionDescription: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
});
