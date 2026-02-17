import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  useColorScheme,
} from 'react-native';
import { TrendingUp, TrendingDown } from 'lucide-react-native';
import { MetalPrice } from '@/types/metal.types';
import { colors } from '@/constants/colors';
import {
  spacing,
  fontSize,
  fontWeight,
  borderRadius,
} from '@/constants/spacing';
import {
  formatCurrency,
  formatCurrencyBoth,
  formatPercentage,
  formatRelativeTime,
  getMetalColor,
} from '@/utils/formatters';

interface MetalCardProps {
  metal: MetalPrice;
  onPress: () => void;
}

export const MetalCard: React.FC<MetalCardProps> = ({ metal, onPress }) => {
  const colorScheme = useColorScheme();
  const theme = colors[colorScheme === 'dark' ? 'dark' : 'light'];

  const isPositive = (metal.changePercent || 0) >= 0;
  const trendColor = isPositive ? theme.success : theme.error;
  const metalAccentColor = getMetalColor(metal.name);
  const { primary: primaryPrice, secondary: secondaryPrice, secondaryCurrency } = formatCurrencyBoth(
    metal.price,
    metal.currency
  );

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: theme.cardBackground,
          borderColor: theme.border,
          shadowColor: theme.shadow,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}>
      <View style={styles.header}>
        <View
          style={[styles.iconCircle, { backgroundColor: metalAccentColor }]}>
          <Text style={styles.iconText}>{metal.symbol}</Text>
        </View>

        <View style={styles.headerInfo}>
          <Text style={[styles.metalName, { color: theme.text }]}>
            {metal.name}
          </Text>
          <Text style={[styles.timestamp, { color: theme.textSecondary }]}>
            {formatRelativeTime(metal.timestamp)}
          </Text>
        </View>
      </View>

      <View style={styles.priceSection}>
        <View>
          <Text style={[styles.price, { color: theme.text }]}>{primaryPrice}</Text>
          {secondaryPrice && (
            <Text style={[styles.secondaryPrice, { color: theme.textSecondary, marginTop: 6 }]}>
              {secondaryPrice}
            </Text>
          )}
        </View>

        {metal.changePercent !== undefined && (
          <View style={styles.changeContainer}>
            {isPositive ? (
              <TrendingUp size={16} color={trendColor} />
            ) : (
              <TrendingDown size={16} color={trendColor} />
            )}
            <Text style={[styles.changeText, { color: trendColor }]}>
              {formatPercentage(metal.changePercent)}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: theme.textSecondary }]}>
          {metal.currency}{secondaryCurrency ? ` • ${secondaryCurrency}` : ''}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: spacing.md,
    marginVertical: spacing.sm,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  iconText: {
    color: '#1A1A1A',
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
  },
  headerInfo: {
    flex: 1,
  },
  metalName: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    marginBottom: spacing.xs,
  },
  timestamp: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.regular,
  },
  priceSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  price: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
  },
  secondaryPrice: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
  },
  changeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  changeText: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
  },
});
