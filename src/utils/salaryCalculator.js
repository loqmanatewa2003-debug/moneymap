// Default recommended percentages for monthly salary distribution
export const defaultPercentages = {
  bills: 30,
  food: 15,
  shopping: 10,
  travel: 10,
  investment: 15,
  savings: 10,
  taxes: 5,
  subscriptions: 5,
};

// Metadata for each category: title, icon, description
const categoryMeta = {
  bills: {
    title: 'Bills & Rent',
    icon: '🏠',
    description: 'House rent, electricity, internet, water, and basic bills',
  },
  food: {
    title: 'Food',
    icon: '🍔',
    description: 'Groceries, meals, coffee, and daily food expenses',
  },
  shopping: {
    title: 'Shopping',
    icon: '🛍️',
    description: 'Clothes, personal items, gifts, and online shopping',
  },
  travel: {
    title: 'Travel',
    icon: '✈️',
    description: 'Trips, transport, vacations, and travel planning',
  },
  investment: {
    title: 'Investment',
    icon: '📈',
    description: 'Long-term investments, business ideas, and future growth',
  },
  savings: {
    title: 'Savings',
    icon: '💰',
    description: 'Money saved for future goals and financial security',
  },
  taxes: {
    title: 'Taxes',
    icon: '🧾',
    description: 'Estimated tax payments or official financial obligations',
  },
  subscriptions: {
    title: 'Subscriptions',
    icon: '📱',
    description: 'Netflix, Spotify, apps, gym, cloud, and monthly services',
  },
};

export const CATEGORY_KEYS = Object.keys(categoryMeta);

export function getCategoryMeta(key) {
  return categoryMeta[key] || { title: key, icon: '📌', description: '' };
}

export function calculateSalaryPlan(salary, percentages = defaultPercentages) {
  const monthlySalary = Number(salary);
  if (!monthlySalary || monthlySalary <= 0) return [];

  return CATEGORY_KEYS.map((key) => {
    const pct = Number(percentages[key]) || 0;
    return {
      key,
      ...categoryMeta[key],
      percentage: pct,
      amount: (monthlySalary * pct) / 100,
    };
  });
}

export function getTotalPercentage(percentages) {
  return CATEGORY_KEYS.reduce(
    (sum, key) => sum + (Number(percentages[key]) || 0),
    0
  );
}

// Format number as Turkish Lira: 1234.5 -> "1.234,50"
export function formatMoney(value) {
  const num = Number(value || 0);
  const fixed = num.toFixed(2); // "1234.50"
  const [intPart, decPart] = fixed.split('.');
  // Add thousand separators (dots for Turkish format)
  const withThousands = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${withThousands},${decPart}`;
}
