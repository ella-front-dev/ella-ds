import { describe, expect, it } from 'vitest';
import { buttonClassName as fromIndex, colorModeInitScript as scriptFromIndex } from './index';
import { buttonClassName, colorModeInitScript, rules } from './server';

describe('server 진입점', () => {
  it('index와 같은 함수·값을 낸다', () => {
    expect(buttonClassName({ variant: 'primary', size: 'lg' })).toBe(fromIndex({ variant: 'primary', size: 'lg' }));
    expect(colorModeInitScript).toBe(scriptFromIndex);
    expect(rules.required('필수')('')).toBe('필수');
  });
});
