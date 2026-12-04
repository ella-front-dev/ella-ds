import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import Button from './Button.vue';
import { buttonClassName } from './buttonClassName';

describe('buttonClassName', () => {
  it('기본값은 EdsButton과 같다', () => {
    expect(buttonClassName()).toBe('eds-button eds-button--primary eds-button--md');
  });

  it('옵션을 주면 EdsButton과 같은 클래스를 낸다', () => {
    const options = { variant: 'danger', size: 'lg', fullWidth: true, iconOnly: true, 'aria-label': '삭제' } as const;
    const w = mount(Button, { props: options });
    expect(buttonClassName(options).split(' ').sort()).toEqual(w.classes().sort());
  });
});
