export const LKR_RATE = 300;

/**
 * Formats a base price amount into Sri Lankan Rupees (Rs.).
 * Example: 180 -> "Rs. 54,000"
 */
export function formatLkr(baseAmount: number): string {
  const lkr = Math.round(baseAmount * LKR_RATE);
  return `Rs. ${lkr.toLocaleString('en-LK')}`;
}
