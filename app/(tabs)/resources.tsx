import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useLanguage, translate } from '@/context/LanguageContext';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '@/constants/theme';
import { CarpoolMatch, ToolItem } from '@/types';

export default function ResourcesScreen() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'tools' | 'carpooling'>('carpooling');

  const carpoolMatches: CarpoolMatch[] = [
    {
      id: '1',
      name: 'David L.',
      profileImage: 'https://i.pravatar.cc/150?img=12',
      routeOverlap: 95,
      departureTime: '7:45 AM',
      seatsOpen: 2,
    },
    {
      id: '2',
      name: 'Maria K.',
      profileImage: 'https://i.pravatar.cc/150?img=47',
      routeOverlap: 95,
      departureTime: '8:00 AM',
      seatsOpen: 1,
    },
  ];

  const tools: ToolItem[] = [
    {
      id: '1',
      name: 'Power Drill',
      owner: 'John M.',
      ownerImage: 'https://i.pravatar.cc/150?img=33',
      category: 'Power Tools',
      available: true,
    },
    {
      id: '2',
      name: 'Ladder (8ft)',
      owner: 'Sarah T.',
      ownerImage: 'https://i.pravatar.cc/150?img=45',
      category: 'Equipment',
      available: true,
    },
    {
      id: '3',
      name: 'Lawn Mower',
      owner: 'Mike R.',
      ownerImage: 'https://i.pravatar.cc/150?img=68',
      category: 'Garden Tools',
      available: false,
      borrowedBy: 'You',
      dueDate: 'Tomorrow',
    },
  ];

  const handleConnect = (name: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // TODO: Open chat or connection flow
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t.resources.title}</Text>
      </View>

      {/* Tab Selector */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'tools' && styles.tabActive]}
          onPress={() => setActiveTab('tools')}
        >
          <Text style={[styles.tabText, activeTab === 'tools' && styles.tabTextActive]}>
            {t.resources.toolLibrary}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'carpooling' && styles.tabActive]}
          onPress={() => setActiveTab('carpooling')}
        >
          <Text style={[styles.tabText, activeTab === 'carpooling' && styles.tabTextActive]}>
            {t.resources.carpooling}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {activeTab === 'carpooling' && (
          <>
            {/* AI Matcher Banner */}
            <View style={styles.aiBanner}>
              <View style={styles.aiBannerContent}>
                <Text style={styles.aiBannerTitle}>{t.resources.aiCommuteMatcher}</Text>
                <Text style={styles.aiBannerTitle}>🚗</Text>
              </View>
              <View style={styles.dotsContainer}>
                <View style={[styles.dot, styles.dotActive]} />
                <View style={styles.dot} />
                <View style={styles.dot} />
              </View>
            </View>

            {/* Carpool Matches */}
            {carpoolMatches.map((match) => (
              <View key={match.id} style={styles.matchCard}>
                <View style={styles.matchHeader}>
                  <Image source={{ uri: match.profileImage }} style={styles.avatar} />
                  <View style={styles.matchInfo}>
                    <Text style={styles.matchLabel}>{t.resources.bestMatch}:</Text>
                    <Text style={styles.matchName}>{match.name}</Text>
                    <Text style={styles.matchDetails}>
                      {translate(t.resources.routeOverlap, { percent: String(match.routeOverlap) })} • {translate(t.resources.departs, { time: match.departureTime })} •{' '}
                      {translate(t.resources.seatsOpen, { count: String(match.seatsOpen) })}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.connectButton}
                  onPress={() => handleConnect(match.name)}
                >
                  <Text style={styles.connectButtonText}>{t.resources.connect}</Text>
                </TouchableOpacity>
              </View>
            ))}
          </>
        )}

        {activeTab === 'tools' && (
          <>
            <Text style={styles.sectionTitle}>{t.resources.availableTools}</Text>
            {tools.map((tool) => (
              <View key={tool.id} style={styles.toolCard}>
                <View style={styles.toolHeader}>
                  <Image source={{ uri: tool.ownerImage }} style={styles.toolAvatar} />
                  <View style={styles.toolInfo}>
                    <Text style={styles.toolName}>{tool.name}</Text>
                    <Text style={styles.toolOwner}>{translate(t.resources.ownedBy, { name: tool.owner })}</Text>
                    <Text style={styles.toolCategory}>{tool.category}</Text>
                  </View>
                </View>
                {tool.available ? (
                  <TouchableOpacity style={styles.requestButton}>
                    <Text style={styles.requestButtonText}>{t.resources.requestToBorrow}</Text>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.borrowedBadge}>
                    <Ionicons name="time" size={16} color={Colors.warmAmber} />
                    <Text style={styles.borrowedText}>
                      {translate(t.resources.borrowedBy, { name: tool.borrowedBy || 'You' })} • {translate(t.resources.due, { date: tool.dueDate || 'Tomorrow' })}
                    </Text>
                  </View>
                )}
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: Spacing.md,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: Typography.fontSize.xl,
    fontWeight: 'bold',
    color: Colors.text,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    padding: Spacing.sm,
    gap: Spacing.sm,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  tabActive: {
    backgroundColor: Colors.communityGreen,
  },
  tabText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.text,
  },
  tabTextActive: {
    color: Colors.white,
  },
  content: {
    flex: 1,
    padding: Spacing.md,
  },
  aiBanner: {
    backgroundColor: Colors.communityGreen,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    minHeight: 120,
    justifyContent: 'space-between',
  },
  aiBannerContent: {
    flex: 1,
  },
  aiBannerTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: 'bold',
    color: Colors.white,
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: Spacing.xs,
    justifyContent: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  dotActive: {
    backgroundColor: Colors.white,
  },
  matchCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.md,
  },
  matchHeader: {
    flexDirection: 'row',
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.full,
    marginRight: Spacing.md,
  },
  matchInfo: {
    flex: 1,
  },
  matchLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  matchName: {
    fontSize: Typography.fontSize.lg,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: Spacing.xs,
  },
  matchDetails: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  connectButton: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.communityGreen,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
  },
  connectButtonText: {
    fontSize: Typography.fontSize.base,
    fontWeight: '600',
    color: Colors.communityGreen,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  toolCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.md,
  },
  toolHeader: {
    flexDirection: 'row',
    marginBottom: Spacing.md,
  },
  toolAvatar: {
    width: 50,
    height: 50,
    borderRadius: BorderRadius.full,
    marginRight: Spacing.md,
  },
  toolInfo: {
    flex: 1,
  },
  toolName: {
    fontSize: Typography.fontSize.base,
    fontWeight: '600',
    color: Colors.text,
  },
  toolOwner: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  toolCategory: {
    fontSize: Typography.fontSize.xs,
    color: Colors.gray400,
    marginTop: 2,
  },
  requestButton: {
    backgroundColor: Colors.communityGreen,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
  },
  requestButtonText: {
    fontSize: Typography.fontSize.base,
    fontWeight: '600',
    color: Colors.white,
  },
  borrowedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: '#FEF3E2',
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  borrowedText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.warmAmber,
    fontWeight: '500',
  },
});
