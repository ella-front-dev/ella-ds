// 검증 규칙: 통과하면 true, 실패하면 화면에 보여 줄 메시지(문자열)를 돌려주는 함수 (Vuetify의 rules와 같은 모양)
export type Rule = (value: string) => true | string;

// 앞의 규칙부터 검사해서 처음 실패한 메시지를 돌려준다. 모두 통과하면 undefined
export function runRules(value: string, rules: readonly Rule[] = []): string | undefined {
  for (const rule of rules) {
    const result = rule(value);
    if (result !== true) return result;
  }
  return undefined;
}

// 자주 쓰는 규칙을 만드는 함수. 메시지는 호출하는 쪽이 정한다 (언어·문구는 DS가 정하지 않는다)
// 빈 값은 required만 막고 나머지 규칙은 통과시킨다 (선택 입력란에 minLength를 걸 수 있게)
export const rules = {
  required: (message: string): Rule => (value) => value.trim() !== '' || message,
  minLength: (min: number, message: string): Rule => (value) => value === '' || value.length >= min || message,
  maxLength: (max: number, message: string): Rule => (value) => value.length <= max || message,
  pattern: (regexp: RegExp, message: string): Rule => (value) => value === '' || new RegExp(regexp.source, regexp.flags.replace('g', '')).test(value) || message,
};
