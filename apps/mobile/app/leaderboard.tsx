import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { engagementApi } from '@azeebo/react-data';
import { LoadingState, ErrorState } from '../src/components/StateContainers';
import { colors } from '../src/theme';
import { brand } from '@azeebo/design-tokens';

interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  displayName: string;
  avatar: string;
  points: number;
  level: number;
  streak: number;
  predictionsCorrect: number;
  badges: string[];
  isCurrentUser: boolean;
}

type TimePeriod = 'daily' | 'weekly' | 'monthly' | 'alltime';
type Category = 'overall' | 'predictions' | 'voting' | 'engagement';

export default function LeaderboardScreen() {
  const router = useRouter();
  const [timePeriod, setTimePeriod] = useState<TimePeriod>('weekly');
  const [category, setCategory] = useState<Category>('overall');

  const {
    data: entries = [],
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['leaderboard', timePeriod, category],
    queryFn: async () => {
      const response = await engagementApi.getLeaderboard(timePeriod, category);
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to load leaderboard');
      }
      return response.data as unknown as LeaderboardEntry[];
    },
    staleTime: 30_000,
  });

  const getRankIcon = (rank: number): string => {
    switch (rank) {
      case 1:
        return '🥇';
      case 2:
        return '🥈';
      case 3:
        return '🥉';
      default:
        return `#${rank}`;
    }
  };

  const getRankColor = (rank: number): string => {
    switch (rank) {
      case 1:
        return colors.accent.gold;
      case 2:
        return colors.accent.silver;
      case 3:
        return colors.accent.bronze;
      default:
        return colors.neutral[500];
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView accessibilityLabel="Leaderboard Screen" style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <LoadingState text="Loading leaderboard..." />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ErrorState
          description={error instanceof Error ? error.message : 'Failed to load leaderboard'}
          onRetry={() => refetch()}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => refetch()}
            colors={[brand.flame]}
          />
        }
      >
        <View style={styles.header}>
          <Text style={styles.title}>Leaderboard</Text>
          <Text style={styles.subtitle}>Top performers this {timePeriod}</Text>
        </View>

        <View style={styles.filterContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
            {(['daily', 'weekly', 'monthly', 'alltime'] as TimePeriod[]).map((period) => (
              <TouchableOpacity
                key={period}
                style={[styles.filterButton, timePeriod === period && styles.filterButtonActive]}
                onPress={() => setTimePeriod(period)}
              >
                <Text style={[styles.filterText, timePeriod === period && styles.filterTextActive]}>
                  {period === 'alltime'
                    ? 'All Time'
                    : period.charAt(0).toUpperCase() + period.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.categoryContainer}>
          {(['overall', 'predictions', 'voting', 'engagement'] as Category[]).map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.categoryButton, category === cat && styles.categoryButtonActive]}
              onPress={() => setCategory(cat)}
            >
              <Text style={[styles.categoryText, category === cat && styles.categoryTextActive]}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.topThree}>
          {entries.slice(0, 3).map((entry) => (
            <View
              key={entry.userId}
              style={[
                styles.topCard,
                entry.rank === 1 && styles.topCardFirst,
                entry.rank === 2 && styles.topCardSecond,
                entry.rank === 3 && styles.topCardThird,
              ]}
            >
              <Text style={styles.rankIcon}>{getRankIcon(entry.rank)}</Text>
              <Image source={{ uri: entry.avatar }} style={styles.topAvatar} />
              <Text style={styles.topName}>{entry.displayName}</Text>
              <Text style={styles.topPoints}>{entry.points.toLocaleString()} pts</Text>
            </View>
          ))}
        </View>

        <View style={styles.listContainer}>
          {entries.slice(3).map((entry) => (
            <TouchableOpacity
              key={entry.userId}
              style={[styles.listItem, entry.isCurrentUser && styles.listItemCurrentUser]}
              onPress={() => router.push(`/(tabs)/profile?userId=${entry.userId}` as const)}
            >
              <Text style={[styles.rankText, { color: getRankColor(entry.rank) }]}>
                {getRankIcon(entry.rank)}
              </Text>
              <Image source={{ uri: entry.avatar }} style={styles.avatar} />
              <View style={styles.userInfo}>
                <Text style={styles.username}>{entry.displayName}</Text>
                <Text style={styles.userStats}>
                  Lvl {entry.level} • {entry.streak}🔥 • {entry.predictionsCorrect}✓
                </Text>
              </View>
              <Text style={styles.pointsText}>{entry.points.toLocaleString()}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg.primary,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text.primary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: colors.text.tertiary,
  },
  filterContainer: {
    marginBottom: 12,
  },
  filterScroll: {
    flexDirection: 'row',
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.bg.tertiary,
    marginRight: 8,
  },
  filterButtonActive: {
    backgroundColor: brand.flame,
  },
  filterText: {
    fontSize: 14,
    color: colors.text.tertiary,
    fontWeight: '500',
  },
  filterTextActive: {
    color: colors.text.primary,
  },
  categoryContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  categoryButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.bg.tertiary,
    alignItems: 'center',
  },
  categoryButtonActive: {
    backgroundColor: brand.flame,
  },
  categoryText: {
    fontSize: 12,
    color: colors.text.tertiary,
    fontWeight: '500',
  },
  categoryTextActive: {
    color: colors.text.primary,
  },
  topThree: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    gap: 12,
    marginBottom: 24,
  },
  topCard: {
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.bg.tertiary,
    flex: 1,
  },
  topCardFirst: {
    borderWidth: 2,
    borderColor: colors.accent.gold,
    transform: [{ scale: 1.05 }],
  },
  topCardSecond: {
    borderWidth: 2,
    borderColor: colors.accent.silver,
  },
  topCardThird: {
    borderWidth: 2,
    borderColor: colors.accent.bronze,
  },
  rankIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  topAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginBottom: 8,
  },
  topName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: 4,
  },
  topPoints: {
    fontSize: 16,
    fontWeight: 'bold',
    color: brand.flame,
  },
  listContainer: {
    gap: 8,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: colors.bg.tertiary,
    borderRadius: 12,
  },
  listItemCurrentUser: {
    borderWidth: 2,
    borderColor: brand.flame,
    backgroundColor: colors.bg.deep,
  },
  rankText: {
    fontSize: 18,
    fontWeight: 'bold',
    width: 40,
    textAlign: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  userInfo: {
    flex: 1,
  },
  username: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 2,
  },
  userStats: {
    fontSize: 12,
    color: colors.text.tertiary,
  },
  pointsText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: brand.flame,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
});
