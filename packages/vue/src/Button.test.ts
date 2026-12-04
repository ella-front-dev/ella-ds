import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Button from './Button.vue';

describe('Button', () => {
  it('기본값: primary·md·type=button', () => {
    const w = mount(Button, { slots: { default: '저장' } });
    expect(w.classes()).toEqual(['eds-button', 'eds-button--primary', 'eds-button--md']);
    expect(w.attributes('type')).toBe('button');
    expect(w.text()).toBe('저장');
  });

  it('variant·size·fullWidth를 클래스로 바꾼다', () => {
    const w = mount(Button, { props: { variant: 'danger', size: 'lg', fullWidth: true } });
    expect(w.classes()).toContain('eds-button--danger');
    expect(w.classes()).toContain('eds-button--lg');
    expect(w.classes()).toContain('eds-button--full');
  });

  it('클릭하면 click을 내보낸다', async () => {
    const w = mount(Button);
    await w.trigger('click');
    expect(w.emitted('click')).toHaveLength(1);
  });

  it('loading이면 aria-busy를 달고 click을 내보내지 않는다 (disabled는 아님)', async () => {
    const w = mount(Button, { props: { loading: true } });
    expect(w.attributes('aria-busy')).toBe('true');
    expect(w.attributes('disabled')).toBeUndefined();
    await w.trigger('click');
    expect(w.emitted('click')).toBeUndefined();
  });

  it('disabled이면 disabled 속성을 단다', () => {
    const w = mount(Button, { props: { disabled: true } });
    expect(w.attributes('disabled')).toBeDefined();
  });

  it('loading 상태의 submit 버튼은 폼 제출을 막는다', async () => {
    let submitted = false;
    const form = document.createElement('form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      submitted = true;
    });
    document.body.append(form);
    const w = mount(Button, { props: { type: 'submit', loading: true }, attachTo: form });
    await w.trigger('click');
    expect(submitted).toBe(false);
    await w.setProps({ loading: false });
    await w.trigger('click');
    expect(submitted).toBe(true);
    w.unmount();
    form.remove();
  });

  it('prefix·suffix 슬롯을 아이콘 래퍼에 넣는다', () => {
    const w = mount(Button, { slots: { default: '확인', prefix: '<i>P</i>', suffix: '<i>S</i>' } });
    expect(w.findAll('.eds-button__icon')).toHaveLength(2);
  });

  it('loading이 아니면 aria-busy가 없다', () => {
    expect(mount(Button).attributes('aria-busy')).toBeUndefined();
  });

  it('disabled이면 click을 내보내지 않는다', async () => {
    const w = mount(Button, { props: { disabled: true } });
    await w.trigger('click');
    expect(w.emitted('click')).toBeUndefined();
  });

  it('loading과 disabled가 함께여도 차단한다', async () => {
    const w = mount(Button, { props: { loading: true, disabled: true } });
    await w.trigger('click');
    expect(w.emitted('click')).toBeUndefined();
    expect(w.attributes('aria-busy')).toBe('true');
  });

  it('type=reset을 그대로 전달한다', () => {
    expect(mount(Button, { props: { type: 'reset' } }).attributes('type')).toBe('reset');
  });

  it('iconOnly는 정사각형 클래스를 붙인다', () => {
    expect(mount(Button, { props: { iconOnly: true, 'aria-label': '닫기' } }).classes()).toContain('eds-button--icon');
  });

  describe('href가 있으면 <a>', () => {
    it('<a>로 그리고 type은 달지 않는다. target·rel은 전달한다', () => {
      const w = mount(Button, { props: { href: '/a' }, attrs: { target: '_blank', rel: 'noopener' }, slots: { default: '이동' } });
      expect(w.element.tagName).toBe('A');
      expect(w.attributes('href')).toBe('/a');
      expect(w.attributes('type')).toBeUndefined();
      expect(w.attributes('target')).toBe('_blank');
      expect(w.classes()).toContain('eds-button--primary');
    });

    it('disabled면 href를 빼고 role=link·aria-disabled를 단다', async () => {
      const w = mount(Button, { props: { href: '/a', disabled: true } });
      expect(w.attributes('href')).toBeUndefined();
      expect(w.attributes('role')).toBe('link');
      expect(w.attributes('aria-disabled')).toBe('true');
      await w.trigger('click');
      expect(w.emitted('click')).toBeUndefined();
    });

    it('loading이면 href를 빼고 aria-busy를 단다', () => {
      const w = mount(Button, { props: { href: '/a', loading: true } });
      expect(w.attributes('href')).toBeUndefined();
      expect(w.attributes('aria-busy')).toBe('true');
      expect(w.attributes('aria-disabled')).toBeUndefined();
      expect(w.attributes('tabindex')).toBe('0'); // loading 버튼처럼 포커스를 유지한다
    });

    it('disabled 링크는 포커스를 받지 않는다 (tabindex 없음)', () => {
      expect(mount(Button, { props: { href: '/a', disabled: true } }).attributes('tabindex')).toBeUndefined();
    });

    it('링크에는 type을 달지 않는다', () => {
      expect(mount(Button, { props: { href: '/a', type: 'submit' } }).attributes('type')).toBeUndefined();
    });

    it('평소에는 click을 내보낸다', async () => {
      const w = mount(Button, { props: { href: '/a' } });
      await w.trigger('click');
      expect(w.emitted('click')).toHaveLength(1);
    });
  });

  // Enter·Space 활성화는 브라우저가 click 이벤트로 바꿔 준다. jsdom은 이 변환을 하지 않아 click으로 대신 검증한다
});

describe('Button iconOnly 접근 가능한 이름', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it('프로덕션(NODE_ENV=production)에서는 경고하지 않는다', () => {
    vi.stubEnv('NODE_ENV', 'production');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    // @ts-expect-error 이름 없는 iconOnly
    mount(Button, { props: { iconOnly: true } });
    expect(warn).not.toHaveBeenCalled();
  });

  it('이름이 없으면 개발 모드 경고를 낸다', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    // @ts-expect-error iconOnly는 aria-label 또는 aria-labelledby가 필수다
    mount(Button, { props: { iconOnly: true } });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0]?.[0])).toContain('aria-label');
  });

  it('빈 aria-label도 이름이 없는 것으로 본다', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    mount(Button, { props: { iconOnly: true, 'aria-label': '' } });
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('aria-label 또는 aria-labelledby가 있으면 경고하지 않는다', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    mount(Button, { props: { iconOnly: true, 'aria-label': '닫기' } });
    mount(Button, { props: { iconOnly: true, 'aria-labelledby': 't' } });
    expect(warn).not.toHaveBeenCalled();
  });

  it('iconOnly가 아니면 경고하지 않는다', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    mount(Button);
    expect(warn).not.toHaveBeenCalled();
  });

  it('링크 iconOnly도 같은 규칙이다', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    // @ts-expect-error 링크도 이름이 필수다
    mount(Button, { props: { href: '/a', iconOnly: true } });
    expect(warn).toHaveBeenCalledTimes(1);
  });
});

describe('Button href 빈 문자열 경계', () => {
  it('href=""도 링크(<a>)로 그린다', () => {
    const w = mount(Button, { props: { href: '' }, slots: { default: '홈' } });
    expect(w.element.tagName).toBe('A');
    expect(w.attributes('href')).toBe('');
  });

  it('href=""여도 loading·disabled면 href를 뺀다', () => {
    expect(mount(Button, { props: { href: '', loading: true } }).attributes('href')).toBeUndefined();
    expect(mount(Button, { props: { href: '', disabled: true } }).attributes('href')).toBeUndefined();
  });
});
