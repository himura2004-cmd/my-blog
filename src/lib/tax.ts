/** 세법이 바뀌면 이 파일의 상수를 고치세요. 금액 단위는 모두 원입니다. (2026년 기준) */
export const PENSION_LIMIT = 6_000_000;
export const PENSION_TOTAL_LIMIT = 9_000_000;
export const OVERSEAS_DEDUCTION = 2_500_000;
export const OVERSEAS_TAX_PERCENT = 22;

/** 연금저축·IRP 세액공제 */
export function pensionCredit(pension: number, irp: number, ratePercent: number) {
  const pensionCredited = Math.min(pension, PENSION_LIMIT);
  const credited = Math.min(pensionCredited + irp, PENSION_TOTAL_LIMIT);
  const remaining = PENSION_TOTAL_LIMIT - credited;
  return {
    /** 세액공제 인정 금액 */
    credited,
    refund: (credited * ratePercent) / 100,
    /** 합산 한도까지 남은 금액 */
    remaining,
    /** 남은 금액 중 연금저축으로 채울 수 있는 금액 */
    remainingInPension: Math.min(remaining, PENSION_LIMIT - pensionCredited),
    /** 남은 금액을 모두 채웠을 때 더 돌려받는 금액 */
    extraRefund: (remaining * ratePercent) / 100,
  };
}

/** 해외주식 양도소득세 */
export function overseasStockTax(gain: number, loss: number, expense: number) {
  const net = gain - loss - expense;
  const taxBase = Math.max(0, net - OVERSEAS_DEDUCTION);
  const tax = (taxBase * OVERSEAS_TAX_PERCENT) / 100;
  return { net, taxBase, tax, afterTax: net - tax };
}

/** 납부 세액이 0원인 이유를 알려 줍니다. 낼 세금이 있으면 빈 문자열입니다. */
export function zeroTaxMessage(net: number, tax: number) {
  if (tax > 0) return '';
  return net > 0
    ? '순양도차익이 기본공제 250만 원 이하라 낼 세금이 없습니다.'
    : '양도차익이 없어 낼 세금이 없습니다.';
}

export function remainingMessage(r: ReturnType<typeof pensionCredit>, format: (won: number) => string) {
  if (r.remaining === 0) return '공제 한도 900만 원을 모두 채웠습니다.';
  const where =
    r.remainingInPension === 0
      ? '연금저축 한도 600만 원은 채웠으니 IRP에 넣어야 공제됩니다.'
      : r.remainingInPension < r.remaining
        ? `이 중 연금저축으로는 ${format(r.remainingInPension)}까지만 공제됩니다.`
        : '연금저축과 IRP 어디에 넣어도 공제됩니다.';
  return `모두 채우면 ${format(r.extraRefund)}을 더 돌려받을 수 있습니다. ${where}`;
}
