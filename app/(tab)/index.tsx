import React from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  StyleSheet,
  useColorScheme,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { RefreshCw } from 'lucide-react-native';
import { useMetals } from '@/hooks/useMetals';
import { MetalCard } from '@/components/MetalCard';
import { Loader } from '@/components/Loader';
import { ErrorView } from '@/components/ErrorView';
import { colors } from '@/constants/colors';
import {
  spacing,
  fontSize,
  fontWeight,
  borderRadius,
} from '@/constants/spacing';

export default function HomeScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = colors[colorScheme === 'dark' ? 'dark' : 'light'];

  const {
    metals,
    loading,
    error,
    refresh,
    autoRefreshEnabled,
    toggleAutoRefresh,
  } = useMetals();

  const [refreshing, setRefreshing] = React.useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const handleMetalPress = (symbol: string) => {
    router.push({
      pathname: '/details',
      params: { symbol },
    });
  };

  if (loading && !refreshing) {
    return <Loader message="Loading metal prices..." />;
  }

  if (error && !metals.length) {
    return <ErrorView message={error} onRetry={refresh} />;
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { backgroundColor: theme.cardBackground }]}>
        <View style={styles.headerContent}>
          <Text style={[styles.title, { color: theme.text }]}>
            Precious Metals
          </Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Live Price Tracker
          </Text>
        </View>

        <View style={styles.controls}>
          <View style={styles.autoRefreshContainer}>
            <Text
              style={[styles.autoRefreshLabel, { color: theme.textSecondary }]}>
              Auto
            </Text>
            <Switch
              value={autoRefreshEnabled}
              onValueChange={toggleAutoRefresh}
              trackColor={{
                false: theme.border,
                true: theme.primary,
              }}
              thumbColor="#FFFFFF"
            />
          </View>

          <TouchableOpacity
            style={[
              styles.refreshButton,
              { backgroundColor: theme.primary },
            ]}
            onPress={handleRefresh}
            activeOpacity={0.8}>
            <RefreshCw size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.primary}
            colors={[theme.primary]}
          />
        }>
        {error && (
          <View
            style={[
              styles.errorBanner,
              { backgroundColor: theme.error + '20', borderColor: theme.error },
            ]}>
            <Text style={[styles.errorText, { color: theme.error }]}>
              {error}
            </Text>
          </View>
        )}

        {metals.map((metal) => (
          <MetalCard
            key={metal.symbol}
            metal={metal}
            onPress={() => handleMetalPress(metal.symbol)}
          />
        ))}

        <Text style={[styles.footerText, { color: theme.textSecondary }]}>
          {autoRefreshEnabled
            ? 'Auto-refreshing every 30 seconds'
            : 'Auto-refresh disabled'}
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: spacing.xxl + spacing.md,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerContent: {
    marginBottom: spacing.md,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.regular,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  autoRefreshContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  autoRefreshLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
  },
  refreshButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: spacing.md,
    paddingBottom: spacing.xxl,
  },
  errorBanner: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
  },
  errorText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    textAlign: 'center',
  },
  footerText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.regular,
    textAlign: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
});
