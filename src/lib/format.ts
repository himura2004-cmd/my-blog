/**
 * 123456789 → '1억 2,346만 원'
 * digits를 1로 주면 만 원 아래 한 자리까지 표시합니다. (1485000 → '148.5만 원')
 */
export function formatKorean(won: number, digits = 0): string {
  if (won < 0) return `-${formatKorean(-won, digits)}`;
  if (won < 10_000) return formatWon(won);
  const scale = 10 ** digits;
  const man = Math.round((won / 10_000) * scale) / scale;
  const eok = Math.floor(man / 10_000);
  const rest = Math.round((man - eok * 10_000) * scale) / scale;
  const restText = `${rest.toLocaleString('ko-KR')}만 원`;
  if (eok === 0) return restText;
  const eokText = `${eok.toLocaleString('ko-KR')}억`;
  return rest === 0 ? `${eokText} 원` : `${eokText} ${restText}`;
}

export function formatWon(won: number): string {
  // Math.round(-0.4)가 '-0'으로 표시되지 않도록 0을 더합니다.
  return `${(Math.round(won) + 0).toLocaleString('ko-KR')}원`;
}
