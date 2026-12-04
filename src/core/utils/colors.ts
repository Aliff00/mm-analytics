/**
 * Deterministic, semantically-mapped colors for Money Manager categories.
 * Guarantees the same category always gets the same color across all months and views.
 */

const FALLBACK_PALETTE = [
  '#38bdf8', // sky-400
  '#818cf8', // indigo-400
  '#34d399', // emerald-400
  '#fbbf24', // amber-400
  '#f472b6', // pink-400
  '#a78bfa', // violet-400
  '#2dd4bf', // teal-400
  '#fb7185', // rose-400
  '#fb923c', // orange-400
  '#60a5fa', // blue-400
];

const KEYWORD_COLORS: Array<[RegExp, string]> = [
  [/food|drink|meal|lunch|dinner|breakfast|coffee|cafe|grocer|eat/i, '#fb923c'], // orange-400
  [/transport|petrol|fuel|car|motor|grab|toll|parking|travel|flight/i, '#38bdf8'], // sky-400
  [/house|housing|home|rent|bill|util|electric|water|internet|unifi|telco/i, '#818cf8'], // indigo-400
  [/shop|cloth|fashion|apparel|gadget|store/i, '#f472b6'], // pink-400
  [/entertain|movie|cinema|game|sub|music|netflix|spotify|fun/i, '#a78bfa'], // violet-400
  [/health|med|clinic|pharmacy|gym|fit|doctor|dental/i, '#34d399'], // emerald-400
  [/edu|book|course|study|school|tuition/i, '#2dd4bf'], // teal-400
  [/salary|income|bonus|dividend|invest|saving/i, '#10b981'], // emerald-500
  [/gift|family|charity|donat|parent|social/i, '#fb7185'], // rose-400
  [/beauty|personal|care|hair|salon/i, '#c084fc'], // purple-400
];

export function getCategoryColor(name: string): string {
  const normalized = (name || 'uncategorized').trim().toLowerCase();

  for (const [pattern, color] of KEYWORD_COLORS) {
    if (pattern.test(normalized)) {
      return color;
    }
  }

  // Deterministic string hash for custom categories
  let hash = 0;
  for (let i = 0; i < normalized.length; i++) {
    hash = (hash * 31 + normalized.charCodeAt(i)) >>> 0;
  }
  return FALLBACK_PALETTE[hash % FALLBACK_PALETTE.length];
}
