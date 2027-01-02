
import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/src/components/ui';
import { useAppTheme } from '@/src/theme/ThemeContext';

interface CategoryBreakdownItem {
  categoryId: number | null;
  categoryName: string;
  amountCents: number;
}

interface ExpenseCategoryBreakdownProps {
  categories: CategoryBreakdownItem[];
}

function formatCurrency(valueCents: number): string {
  return (valueCents / 100).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function ExpenseCategoryBreakdown({
  categories,
}: ExpenseCategoryBreakdownProps) {
  const { colors } = useAppTheme();

  const sortedCategories = [...categories]
    .filter((item) => item.amountCents > 0)
    .sort((a, b) => b.amountCents - a.amountCents);

  const topCategories = sortedCategories.slice(0, 5);
  const remainingCategories = sortedCategories.slice(5);

  const otherAmountCents = remainingCategories.reduce(
    (total, item) => total + item.amountCents,
    0,
  );

  const totalCents = sortedCategories.reduce(
    (total, item) => total + item.amountCents,
    0,
  );

  const displayedCategories = [
    ...topCategories.map((item) => ({
      name: item.categoryName,
      amountCents: item.amountCents,
    })),
    ...(otherAmountCents > 0
      ? [
          {
            name: 'Demais contas',
            amountCents: otherAmountCents,
          },
        ]
      : []),
  ];

  return (
    <Card>
      <View style={styles.container}>
        <Text style={[styles.title, { color: colors['on-surface'] }]}>
          Onde o dinheiro está indo
        </Text>

        <Text
          style={[
            styles.subtitle,
            { color: colors['on-surface-variant'] },
          ]}
        >
          Distribuição das despesas por categoria
        </Text>

        {displayedCategories.length === 0 ? (
          <Text
            style={[
              styles.emptyText,
              { color: colors['on-surface-variant'] },
            ]}
          >
            Nenhuma despesa registrada neste período.
          </Text>
        ) : (
          <View style={styles.list}>
            {displayedCategories.map((item, index) => {
              const percentage =
                totalCents > 0
                  ? (item.amountCents / totalCents) * 100
                  : 0;

              return (
                <View key={`${item.name}-${index}`} style={styles.item}>
                  <View style={styles.itemHeader}>
                    <Text
                      style={[
                        styles.categoryName,
                        { color: colors['on-surface'] },
                      ]}
                      numberOfLines={1}
                    >
                      {item.name}
                    </Text>

                    <View style={styles.amountContainer}>
                      <Text
                        style={[
                          styles.amount,
                          { color: colors['on-surface'] },
                        ]}
                      >
                        {formatCurrency(item.amountCents)}
                      </Text>

                      <Text
                        style={[
                          styles.percentage,
                          { color: colors['on-surface-variant'] },
                        ]}
                      >
                        {percentage.toFixed(1).replace('.', ',')}%
                      </Text>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.progressBackground,
                      {
                        backgroundColor:
                          colors['surface-container-high'],
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${percentage}%`,
                          backgroundColor:
                            index === 0
                              ? colors.primary
                              : colors.secondary,
                        },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  title: {
    fontSize: 16,
    fontFamily: 'Outfit-SemiBold',
  },
  subtitle: {
    fontSize: 13,
    fontFamily: 'Commissioner-Regular',
  },
  list: {
    gap: 16,
  },
  item: {
    gap: 7,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  categoryName: {
    flex: 1,
    fontSize: 13,
    fontFamily: 'Commissioner-SemiBold',
  },
  amountContainer: {
    alignItems: 'flex-end',
    gap: 2,
  },
  amount: {
    fontSize: 13,
    fontFamily: 'SplineSansMono-Regular',
  },
  percentage: {
    fontSize: 11,
    fontFamily: 'Commissioner-Regular',
  },
  progressBackground: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  emptyText: {
    fontSize: 12,
    fontFamily: 'Commissioner-Regular',
  },
});
