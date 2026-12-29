/** 세법이 바뀌면 이 파일의 상수를 고치세요. 금액 단위는 모두 원입니다. (2026년 기준) */
export const PENSION_LIMIT = 6_000_000;
export const PENSION_TOTAL_LIMIT = 9_000_000;
/** 연금저축·IRP·DC 추가납입을 합친 연간 납입한도 */
export const PENSION_DEPOSIT_LIMIT = 18_000_000;
export const OVERSEAS_DEDUCTION = 2_500_000;
export const OVERSEAS_TAX_PERCENT = 22;

/** 연금저축·IRP 세액공제. dc는 DC형 퇴직연금에 본인이 추가로 넣은 금액이며 IRP와 같은 한도를 씁니다. */
export function pensionCredit(pension: number, irp: number, dc: number, ratePercent: number) {
  const deposit = pension + irp + dc;
  const pensionCredited = Math.min(pension, PENSION_LIMIT);
  const credited = Math.min(pensionCredited + irp + dc, PENSION_TOTAL_LIMIT);
  const depositRoom = Math.max(0, PENSION_DEPOSIT_LIMIT - deposit);
  // 공제 한도가 남았어도 납입한도를 넘겨 넣을 수는 없습니다.
  const remaining = Math.min(PENSION_TOTAL_LIMIT - credited, depositRoom);
  return {
    /** 납입액 합계가 연간 납입한도를 넘었는지 */
    overDeposit: deposit > PENSION_DEPOSIT_LIMIT,
    /** 연간 납입한도까지 남은 금액 */
    depositRoom,
    /** 세액공제 인정 금액 */
    credited,
    refund: (credited * ratePercent) / 100,
    /** 더 넣으면 세액공제를 받을 수 있는 금액 */
    remaining,
    /** 남은 금액 중 연금저축으로 채울 수 있는 금액 */
    remainingInPension: Math.min(remaining, PENSION_LIMIT - pensionCredited),
    /** 남은 금액을 모두 채웠을 때 더 돌려받는 금액 */
    extraRefund: (remaining * ratePercent) / 100,
  };
}

/** 해외주식 양도소득세 */
export function overseasStockTax(gain: number, loss: number, expense: number, usedDeduction = 0) {
  const net = gain - loss - expense;
  /** 다른 주식에 쓰고 남은 기본공제 */
  const deduction = Math.max(0, OVERSEAS_DEDUCTION - usedDeduction);
  const taxBase = Math.max(0, net - deduction);
  const tax = (taxBase * OVERSEAS_TAX_PERCENT) / 100;
  return { net, deduction, taxBase, tax, afterTax: net - tax };
}

/** 납부 세액이 0원인 이유를 알려 줍니다. 낼 세금이 있으면 빈 문자열입니다. */
export function zeroTaxMessage(
  { net, tax, deduction }: ReturnType<typeof overseasStockTax>,
  format: (won: number) => string,
) {
  if (tax > 0) return '';
  return net > 0
    ? `순양도차익이 남은 기본공제 ${format(deduction)} 이하라 낼 세금이 없습니다.`
    : '양도차익이 없어 낼 세금이 없습니다.';
}

export function remainingMessage(r: ReturnType<typeof pensionCredit>, format: (won: number) => string) {
  if (r.credited === PENSION_TOTAL_LIMIT) return '공제 한도 900만 원을 모두 채웠습니다.';
  if (r.remaining === 0) {
    return '공제 한도는 남았지만 연간 납입한도 1,800만 원을 모두 채워 더 넣을 수 없습니다.';
  }
  const where =
    r.remainingInPension === 0
      ? '연금저축 한도 600만 원은 채웠으니 IRP나 DC형 퇴직연금에 넣어야 공제됩니다.'
      : r.remainingInPension < r.remaining
        ? `이 중 연금저축으로는 ${format(r.remainingInPension)}까지만 공제됩니다.`
        : '연금저축과 IRP 어디에 넣어도 공제됩니다.';
  return `모두 채우면 ${format(r.extraRefund)}을 더 돌려받을 수 있습니다. ${where}`;
}
