// Predict when the user will reach a goal based on their monthly savings
// Inputs: target (₺), saved (₺), monthly savings (₺)
// Returns: { monthsLeft, reachDate, remaining }
export function predictGoalReachDate(target, saved, monthlySavings) {
  const remaining = Math.max(target - saved, 0);
  if (remaining === 0) {
    return { monthsLeft: 0, reachDate: new Date(), remaining: 0, feasible: true };
  }
  if (!monthlySavings || monthlySavings <= 0) {
    return { monthsLeft: Infinity, reachDate: null, remaining, feasible: false };
  }
  const monthsLeft = Math.ceil(remaining / monthlySavings);
  const reachDate = new Date();
  reachDate.setMonth(reachDate.getMonth() + monthsLeft);
  return { monthsLeft, reachDate, remaining, feasible: true };
}

// Format a Date as "Mar 2028"
export function formatReachDate(date) {
  if (!date) return '—';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[date.getMonth()]} ${date.getFullYear()}`;
}

// Group expenses by category: { bills: 450, food: 1200, ... }
export function groupExpensesByCategory(expenses) {
  const totals = {};
  for (const e of expenses) {
    totals[e.category] = (totals[e.category] || 0) + Number(e.amount);
  }
  return totals;
}

// Compare actual spending vs planned budget per category
// Returns [{ key, planned, actual, diff, percentUsed, status }]
// status: 'over' | 'ok' | 'under'
export function compareActualVsPlan(plan, expenses) {
  const actuals = groupExpensesByCategory(expenses);
  return plan.map((item) => {
    const actual = actuals[item.key] || 0;
    const diff = item.amount - actual; // positive = under budget, negative = over
    const percentUsed = item.amount > 0 ? (actual / item.amount) * 100 : 0;
    let status = 'ok';
    if (percentUsed > 100) status = 'over';
    else if (percentUsed < 50) status = 'under';
    return {
      key: item.key,
      title: item.title,
      icon: item.icon,
      planned: item.amount,
      actual,
      diff,
      percentUsed,
      status,
    };
  });
}

// Generate insight messages from comparison data
export function generateInsights(comparison, totalSalary) {
  const insights = [];
  if (!comparison.length) return insights;

  // Biggest overspend
  const overspends = comparison.filter((c) => c.status === 'over');
  if (overspends.length) {
    const worst = [...overspends].sort((a, b) => a.diff - b.diff)[0];
    insights.push({
      type: 'warning',
      icon: '⚠️',
      title: `You are overspending on ${worst.title}`,
      message: `Planned ${Math.round(worst.planned)} ₺ but spent ${Math.round(worst.actual)} ₺. That is ${Math.round(worst.percentUsed)}% of your budget.`,
    });
  }

  // Under-used category (good saver)
  const unders = comparison.filter((c) => c.status === 'under' && c.planned > 0);
  if (unders.length) {
    const best = [...unders].sort((a, b) => a.percentUsed - b.percentUsed)[0];
    insights.push({
      type: 'success',
      icon: '✅',
      title: `Great control on ${best.title}`,
      message: `Only ${Math.round(best.percentUsed)}% of your ${best.title} budget used. Consider moving the rest to savings or a goal.`,
    });
  }

  // Total spent vs salary
  const totalSpent = comparison.reduce((s, c) => s + c.actual, 0);
  if (totalSalary > 0) {
    const pct = (totalSpent / totalSalary) * 100;
    if (pct > 90) {
      insights.push({
        type: 'warning',
        icon: '🔥',
        title: 'You are spending almost all your salary',
        message: `You have used ${Math.round(pct)}% of this month's income. Try to keep at least 20% for savings and investment.`,
      });
    } else if (pct < 60 && totalSpent > 0) {
      insights.push({
        type: 'success',
        icon: '💪',
        title: 'Strong savings rate this month',
        message: `You spent only ${Math.round(pct)}% of your income. Put the surplus into a goal to reach it faster.`,
      });
    }
  }

  return insights;
}
