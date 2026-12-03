import { describe, expect, it } from 'vitest';
import { rules, runRules } from './validation';

describe('runRules', () => {
  it('규칙이 없거나 모두 통과하면 undefined', () => {
    expect(runRules('a')).toBeUndefined();
    expect(runRules('a', [() => true, () => true])).toBeUndefined();
  });
  it('처음 실패한 규칙의 메시지를 돌려주고 뒤 규칙은 실행하지 않는다', () => {
    let called = 0;
    const second = () => {
      called += 1;
      return '둘째';
    };
    expect(runRules('a', [() => '첫째', second])).toBe('첫째');
    expect(called).toBe(0);
  });
});

describe('rules', () => {
  it('required: 공백만 있어도 실패', () => {
    expect(rules.required('필수')('')).toBe('필수');
    expect(rules.required('필수')('  ')).toBe('필수');
    expect(rules.required('필수')('a')).toBe(true);
  });
  it('minLength·maxLength·pattern: 빈 값은 required가 아니면 통과', () => {
    expect(rules.minLength(3, '짧음')('')).toBe(true);
    expect(rules.minLength(3, '짧음')('ab')).toBe('짧음');
    expect(rules.minLength(3, '짧음')('abc')).toBe(true);
    expect(rules.maxLength(3, '김')('abcd')).toBe('김');
    expect(rules.pattern(/^\d+$/, '숫자')('')).toBe(true);
    expect(rules.pattern(/^\d+$/, '숫자')('a1')).toBe('숫자');
    expect(rules.pattern(/^\d+$/, '숫자')('12')).toBe(true);
  });
  it('pattern: g 플래그가 있어도 호출마다 같은 결과', () => {
    const rule = rules.pattern(/a/g, '실패');
    expect(rule('a')).toBe(true);
    expect(rule('a')).toBe(true);
  });
});
