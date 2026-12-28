/** 원금 대비 수익률. '-0.0%'로 표시되지 않게 합니다. */
export function formatReturn({ profit, principal }: YearRow) {
  return `${(Math.round((profit / principal) * 1000) / 10 + 0).toFixed(1)}%`;
}

/** 자산에서 원금이 차지하는 비율(%). 손실이면 100을 넘지 않게 자릅니다. */
export function principalShare({ principal, total }: YearRow) {
  return Math.min(100, (principal / total) * 100);
}

export interface YearRow {
  year: number;
  principal: number;
  total: number;
  profit: number;
}

/**
 * 매월 말 일정 금액을 적립할 때의 연도별 자산.
 * 연수익률은 실효 수익률(CAGR)로 보고 월 수익률 (1 + r)^(1/12) - 1 로 환산합니다.
 */
export function compoundByYear(monthly: number, years: number, annualPercent: number): YearRow[] {
  const monthlyRate = Math.pow(1 + annualPercent / 100, 1 / 12) - 1;
  const rows: YearRow[] = [];
  let total = 0;
  for (let month = 1; month <= years * 12; month++) {
    total = total * (1 + monthlyRate) + monthly;
    if (month % 12 === 0) {
      const principal = monthly * month;
      rows.push({ year: month / 12, principal, total, profit: total - principal });
    }
  }
  return rows;
}
