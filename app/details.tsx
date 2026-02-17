import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  useColorScheme,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, TrendingUp, TrendingDown } from 'lucide-react-native';
import { fetchMetalBySymbol } from '@/api/metalsApi';
import { MetalPrice } from '@/types/metal.types';
import { Loader } from '@/components/Loader';
import { ErrorView } from '@/components/ErrorView';
import { colors } from '@/constants/colors';
import {
  spacing,
  fontSize,
  fontWeight,
  borderRadius,
} from '@/constants/spacing';
import {
  formatCurrency,
  formatPercentage,
  formatTimestamp,
  getMetalColor,
} from '@/utils/formatters';
import { formatCurrencyBoth } from '@/utils/formatters';

export default function DetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ symbol: string }>();
  const colorScheme = useColorScheme();
  const theme = colors[colorScheme === 'dark' ? 'dark' : 'light'];

  const [metal, setMetal] = useState<MetalPrice | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await fetchMetalBySymbol(params.symbol);

      if (data) {
        setMetal(data);
      } else {
        setError('Metal not found');
      }
    } catch (err) {
      setError('Failed to fetch metal details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [params.symbol]);

  if (loading) {
    return <Loader message="Loading details..." />;
  }

  if (error || !metal) {
    return (
      <ErrorView
        message={error || 'Metal not found'}
        onRetry={fetchData}
      />
    );
  }

  const isPositive = (metal.changePercent || 0) >= 0;
  const trendColor = isPositive ? theme.success : theme.error;
  const metalAccentColor = getMetalColor(metal.name);
  const priceBoth = formatCurrencyBoth(metal.price, metal.currency);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { backgroundColor: theme.cardBackground }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}>
          <ArrowLeft size={24} color={theme.text} />
        </TouchableOpacity>

        <View style={styles.headerContent}>
          <Text style={[styles.headerTitle, { color: theme.text }]}>
            {metal.name}
          </Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
            {metal.symbol}
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}>
        <View
          style={[
            styles.priceCard,
            {
              backgroundColor: theme.cardBackground,
              borderColor: theme.border,
            },
          ]}>
          <View
            style={[
              styles.metalIcon,
              { backgroundColor: metalAccentColor + '20' },
            ]}>
            <Text
              style={[styles.metalIconText, { color: metalAccentColor }]}>
              {metal.symbol}
            </Text>
          </View>

          {(() => {
            const { primary, secondary } = formatCurrencyBoth(
              metal.price,
              metal.currency
            );
            return (
              <>
                <Text style={[styles.currentPrice, { color: theme.text }]}> {primary} </Text>
                {secondary && (
                  <Text style={[styles.timestamp, { color: theme.textSecondary }]}> {secondary} </Text>
                )}
              </>
            );
          })()}

          {metal.changePercent !== undefined && (
            <View style={[styles.changeContainer, { borderColor: trendColor }]}>
              {isPositive ? (
                <TrendingUp size={20} color={trendColor} />
              ) : (
                <TrendingDown size={20} color={trendColor} />
              )}
              <Text style={[styles.changeText, { color: trendColor }]}>
                {formatPercentage(metal.changePercent)}
              </Text>
            </View>
          )}

          <Text style={[styles.timestamp, { color: theme.textSecondary }]}>
            Last updated: {formatTimestamp(metal.timestamp)}
          </Text>
        </View>

        <View
          style={[
            styles.detailsCard,
            {
              backgroundColor: theme.cardBackground,
              borderColor: theme.border,
            },
          ]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Market Details
          </Text>

          <DetailRow
            label="Open Price"
            value={
              metal.open
                ? (() => {
                    const { primary, secondary } = formatCurrencyBoth(
                      metal.open,
                      metal.currency
                    );
                    return secondary ? `${primary} (${secondary})` : primary;
                  })()
                : 'N/A'
            }
            theme={theme}
          />

          <DetailRow
            label="Previous Close"
            value={
              metal.previousClose
                ? (() => {
                    const { primary, secondary } = formatCurrencyBoth(
                      metal.previousClose,
                      metal.currency
                    );
                    return secondary ? `${primary} (${secondary})` : primary;
                  })()
                : 'N/A'
            }
            theme={theme}
          />

          <DetailRow
            label="Day High"
            value={
              metal.dayHigh
                ? (() => {
                    const { primary, secondary } = formatCurrencyBoth(
                      metal.dayHigh,
                      metal.currency
                    );
                    return secondary ? `${primary} (${secondary})` : primary;
                  })()
                : 'N/A'
            }
            theme={theme}
            valueColor={theme.success}
          />

          <DetailRow
            label="Day Low"
            value={
              metal.dayLow
                ? (() => {
                    const { primary, secondary } = formatCurrencyBoth(
                      metal.dayLow,
                      metal.currency
                    );
                    return secondary ? `${primary} (${secondary})` : primary;
                  })()
                : 'N/A'
            }
            theme={theme}
            valueColor={theme.error}
          />

          <DetailRow
            label="Currency"
            value={`${metal.currency}${priceBoth.secondaryCurrency ? ` • ${priceBoth.secondaryCurrency}` : ''}`}
            theme={theme}
            isLast
          />
        </View>

        <View
          style={[
            styles.infoCard,
            {
              backgroundColor: theme.primary + '10',
              borderColor: theme.primary,
            },
          ]}>
          <Text style={[styles.infoText, { color: theme.text }]}>
            Prices are updated every 30 seconds and reflect current market
            conditions for precious metals trading.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

interface DetailRowProps {
  label: string;
  value: string;
  theme: any;
  valueColor?: string;
  isLast?: boolean;
}

const DetailRow: React.FC<DetailRowProps> = ({
  label,
  value,
  theme,
  valueColor,
  isLast = false,
}) => (
  <View
    style={[
      styles.detailRow,
      !isLast && { borderBottomWidth: 1, borderBottomColor: theme.border },
    ]}>
    <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
      {label}
    </Text>
    <Text
      style={[
        styles.detailValue,
        { color: valueColor || theme.text },
      ]}>
      {value}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: spacing.xxl + spacing.md,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    marginBottom: spacing.xs,
  },
  headerSubtitle: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.regular,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
  },
  priceCard: {
    padding: spacing.xl,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    alignItems: 'center',
    marginBottom: spacing.lg,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  metalIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  metalIconText: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
  },
  currentPrice: {
    fontSize: 48,
    fontWeight: fontWeight.bold,
    marginBottom: spacing.md,
  },
  changeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    marginBottom: spacing.md,
  },
  changeText: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
  },
  timestamp: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.regular,
  },
  detailsCard: {
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    marginBottom: spacing.lg,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    marginBottom: spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  detailLabel: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.regular,
  },
  detailValue: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
  },
  infoCard: {
    padding: spacing.lg,
    borderRadius: borderRadius.md,
    borderWidth: 1,
  },
  infoText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.regular,
    lineHeight: 20,
    textAlign: 'center',
  },
});
