/** 계산기 페이지 공통 스크립트. CalcField.astro로 만든 입력칸과 함께 씁니다. */

/** data-out="name" 요소의 글자를 바꿉니다. */
export function setOut(name: string, text: string) {
  outEl(name).textContent = text;
}

export function outEl(name: string) {
  return document.querySelector<HTMLElement>(`[data-out="${name}"]`)!;
}

/**
 * 숫자칸과 슬라이더를 연결하고, 모든 값이 올바를 때마다 onValid를 부릅니다.
 * 입력이 잘못된 동안에는 부르지 않으므로 마지막 결과가 그대로 남습니다.
 */
export function bindCalculator(onValid: (values: Record<string, number>, form: HTMLFormElement) => void) {
  const form = document.querySelector<HTMLFormElement>('#calc-form')!;
  const fields = [...form.querySelectorAll<HTMLElement>('[data-field]')].map((el) => ({
    id: el.dataset.field!,
    number: el.querySelector<HTMLInputElement>('input[type="number"]')!,
    range: el.querySelector<HTMLInputElement>('input[type="range"]')!,
    error: el.querySelector<HTMLElement>('[data-error]')!,
    integer: 'integer' in el.dataset,
    optional: 'optional' in el.dataset,
  }));

  // 빈칸이나 '-'처럼 입력 중인 값이면 슬라이더를 그대로 둡니다.
  function syncRange({ number, range, optional }: (typeof fields)[number]) {
    if (number.value !== '') range.value = number.value;
    else if (optional) range.value = range.min;
  }

  function calculate() {
    let valid = true;
    const values: Record<string, number> = {};
    for (const { id, number, error, integer, optional } of fields) {
      const blank = number.value === '' && !number.validity.badInput;
      const v = blank && optional ? 0 : number.valueAsNumber;
      const ok =
        Number.isFinite(v) &&
        v >= Number(number.min) &&
        v <= Number(number.max) &&
        (!integer || Number.isInteger(v));
      error.hidden = ok;
      number.setAttribute('aria-invalid', String(!ok));
      valid &&= ok;
      values[id] = v;
    }
    if (valid) onValid(values, form);
  }

  for (const field of fields) {
    const { number, range } = field;
    number.addEventListener('input', () => {
      syncRange(field);
      calculate();
    });
    range.addEventListener('input', () => {
      number.value = range.value;
      calculate();
    });
  }
  for (const radio of form.querySelectorAll('input[type="radio"]')) {
    radio.addEventListener('change', calculate);
  }
  form.addEventListener('submit', (e) => e.preventDefault());

  // 뒤로 가기로 돌아왔을 때 브라우저가 복원한 입력값과 결과를 맞춥니다.
  addEventListener('pageshow', () => {
    fields.forEach(syncRange);
    calculate();
  });
}
