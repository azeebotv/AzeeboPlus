import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from 'react-native';
import { useRouter } from 'expo-router';
import {
  useNotifications,
  useMarkNotificationRead,
  useMarkAllNotificationsRead,
} from '../src/hooks/useNotificationQuery';
import { LoadingState, ErrorState } from '../src/components/StateContainers';
import { radius, colors } from '../src/theme';
import { brand } from '@azeebo/design-tokens';

export default function NotificationsScreen() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [pushEnabled, setPushEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(true);

  const { data, isLoading, error, refetch } = useNotifications();
  const markAsReadMutation = useMarkNotificationRead();
  const markAllAsReadMutation = useMarkAllNotificationsRead();

  const notificationsList = data?.items ?? [];

  if (isLoading) {
    return (
      <SafeAreaView
        style={[
          styles.container,
          { backgroundColor: colorScheme === 'dark' ? '#000000' : '#ffffff' },
        ]}
      >
        <ScrollView
          style={[
            styles.container,
            { backgroundColor: colorScheme === 'dark' ? '#000000' : '#ffffff' },
          ]}
        >
          <LoadingState text="Loading notifications..." />
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView
        style={[
          styles.container,
          { backgroundColor: colorScheme === 'dark' ? '#000000' : '#ffffff' },
        ]}
      >
        <ScrollView
          style={[
            styles.container,
            { backgroundColor: colorScheme === 'dark' ? '#000000' : '#ffffff' },
          ]}
        >
          <ErrorState
            description={error instanceof Error ? error.message : 'Failed to load'}
            onRetry={() => refetch()}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  const markAsRead = async (id: string) => {
    markAsReadMutation.mutate(id);
  };

  const markAllAsRead = () => {
    markAllAsReadMutation.mutate();
  };

  const unreadCount = notificationsList.filter((n) => !n.read).length;

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: colorScheme === 'dark' ? '#000000' : '#ffffff' },
      ]}
    >
      <ScrollView
        style={[
          styles.container,
          { backgroundColor: colorScheme === 'dark' ? '#000000' : '#ffffff' },
        ]}
      >
        <View style={[styles.header, { paddingTop: insets.top }]}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            accessibilityLabel="Go back"
          >
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text
            style={[styles.headerTitle, { color: colorScheme === 'dark' ? '#ffffff' : '#000000' }]}
          >
            Notifications
          </Text>
          {unreadCount > 0 && (
            <TouchableOpacity
              style={styles.markAllButton}
              onPress={markAllAsRead}
              accessibilityLabel="Mark all notifications as read"
            >
              <Text style={styles.markAllText}>Mark All Read</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.notificationList}>
          {notificationsList.length === 0 ? (
            <View style={{ padding: 40, alignItems: 'center' }}>
              <Text style={{ fontSize: 48, marginBottom: 12 }}>🔔</Text>
              <Text style={[{ fontSize: 16, color: colors.text.secondary }]}>
                No notifications yet
              </Text>
            </View>
          ) : (
            notificationsList.map((notification) => (
              <TouchableOpacity
                key={notification.id}
                style={[styles.notificationCard, notification.read && { opacity: 0.6 }]}
                onPress={() => markAsRead(notification.id)}
                accessibilityLabel={`Notification: ${notification.title}`}
              >
                <View style={styles.notificationContent}>
                  <Text
                    style={[
                      styles.notificationTitle,
                      { color: colorScheme === 'dark' ? '#ffffff' : '#000000' },
                    ]}
                  >
                    {notification.title}
                  </Text>
                  <Text style={styles.notificationMessage}>{notification.body || ''}</Text>
                  <View style={styles.notificationFooter}>
                    <Text style={styles.notificationTime}>
                      {new Date(notification.createdAt).toLocaleDateString()}
                    </Text>
                  </View>
                </View>
                {!notification.read && <View style={styles.unreadDot} />}
              </TouchableOpacity>
            ))
          )}
        </View>

        <View style={styles.settingsSection}>
          <Text
            style={[styles.sectionTitle, { color: colorScheme === 'dark' ? '#ffffff' : '#000000' }]}
          >
            Notification Settings
          </Text>
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text
                style={[
                  styles.settingTitle,
                  { color: colorScheme === 'dark' ? '#ffffff' : '#000000' },
                ]}
              >
                Push Notifications
              </Text>
              <Text style={styles.settingDescription}>Receive important updates</Text>
            </View>
            <Switch
              value={pushEnabled}
              onValueChange={setPushEnabled}
              trackColor={{ false: 'rgba(255,255,255,0.2)', true: brand.flame }}
              thumbColor={pushEnabled ? '#ffffff' : '#f4f3f4'}
            />
          </View>
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text
                style={[
                  styles.settingTitle,
                  { color: colorScheme === 'dark' ? '#ffffff' : '#000000' },
                ]}
              >
                Email Notifications
              </Text>
              <Text style={styles.settingDescription}>
                Receive newsletters and updates via email
              </Text>
            </View>
            <Switch
              value={emailEnabled}
              onValueChange={setEmailEnabled}
              trackColor={{ false: 'rgba(255,255,255,0.2)', true: brand.flame }}
              thumbColor={emailEnabled ? '#ffffff' : '#f4f3f4'}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    paddingTop: 40,
    backgroundColor: colors.bg.secondary,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.bg.tertiary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    color: colors.text.primary,
    fontSize: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text.primary,
  },
  markAllButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: brand.flame,
    borderRadius: radius.sm,
  },
  markAllText: {
    color: colors.text.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  notificationList: {
    padding: 16,
    gap: 12,
  },
  notificationCard: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    backgroundColor: colors.bg.secondary,
    borderRadius: radius.lg,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  icon: {
    fontSize: 18,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
    color: colors.text.primary,
  },
  notificationMessage: {
    fontSize: 13,
    color: colors.text.secondary,
    marginBottom: 8,
  },
  notificationFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  notificationTime: {
    fontSize: 12,
    color: colors.text.tertiary,
  },
  notificationAction: {
    fontSize: 12,
    color: brand.flame,
    fontWeight: '600',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.error[500],
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  settingsSection: {
    padding: 16,
    paddingTop: 0,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
    color: colors.text.primary,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: colors.bg.secondary,
    borderRadius: radius.lg,
    marginBottom: 12,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
    color: colors.text.primary,
  },
  settingDescription: {
    fontSize: 12,
    color: colors.text.secondary,
  },
});
