import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('기본값: primary·md·type=button', () => {
    render(<Button>저장</Button>);
    const button = screen.getByRole('button', { name: '저장' });
    expect(button.className).toBe('eds-button eds-button--primary eds-button--md');
    expect(button.getAttribute('type')).toBe('button');
  });

  it('variant·size·fullWidth를 클래스로 바꾸고 사용자 className을 합친다', () => {
    render(
      <Button variant="danger" size="lg" fullWidth className="mine">
        삭제
      </Button>,
    );
    const { classList } = screen.getByRole('button');
    expect([...classList]).toEqual(
      expect.arrayContaining(['eds-button--danger', 'eds-button--lg', 'eds-button--full', 'mine']),
    );
  });

  it('클릭하면 onClick을 부른다', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>확인</Button>);
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('loading이면 aria-busy를 달고 onClick을 부르지 않는다 (disabled는 아님)', () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        저장 중
      </Button>,
    );
    const button = screen.getByRole('button');
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.hasAttribute('disabled')).toBe(false);
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('loading이 아니면 aria-busy가 없다', () => {
    render(<Button>저장</Button>);
    expect(screen.getByRole('button').hasAttribute('aria-busy')).toBe(false);
  });

  it('disabled이면 disabled 속성을 달고 onClick을 부르지 않는다', () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        저장
      </Button>,
    );
    const button = screen.getByRole('button');
    expect(button.hasAttribute('disabled')).toBe(true);
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('loading과 disabled가 함께여도 차단한다', () => {
    const onClick = vi.fn();
    render(
      <Button loading disabled onClick={onClick}>
        저장
      </Button>,
    );
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('loading 상태의 submit 버튼은 폼 제출을 막는다', () => {
    const onSubmit = vi.fn((e: { preventDefault: () => void }) => e.preventDefault());
    const { rerender } = render(
      <form onSubmit={onSubmit}>
        <Button type="submit" loading>
          저장
        </Button>
      </form>,
    );
    fireEvent.click(screen.getByRole('button'));
    expect(onSubmit).not.toHaveBeenCalled();
    rerender(
      <form onSubmit={onSubmit}>
        <Button type="submit">저장</Button>
      </form>,
    );
    fireEvent.click(screen.getByRole('button'));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('loading이 아니어도 사용자가 준 aria-busy를 지우지 않는다', () => {
    render(<Button aria-busy="true">저장</Button>);
    expect(screen.getByRole('button').getAttribute('aria-busy')).toBe('true');
  });

  it('ref를 받는다 (React 19)', () => {
    let node: HTMLButtonElement | null = null;
    render(<Button ref={(el) => { node = el; }}>저장</Button>);
    expect(node).toBeInstanceOf(HTMLButtonElement);
  });

  it('prefix·suffix가 false나 빈 문자열이면 아이콘 래퍼를 그리지 않는다', () => {
    const { container } = render(<Button prefix={false} suffix="">확인</Button>);
    expect(container.querySelectorAll('.eds-button__icon')).toHaveLength(0);
  });

  it('type=reset을 그대로 전달한다', () => {
    render(<Button type="reset">초기화</Button>);
    expect(screen.getByRole('button').getAttribute('type')).toBe('reset');
  });

  it('prefix·suffix를 아이콘 래퍼에 넣는다', () => {
    const { container } = render(
      <Button prefix={<i>P</i>} suffix={<i>S</i>}>
        확인
      </Button>,
    );
    expect(container.querySelectorAll('.eds-button__icon')).toHaveLength(2);
  });

  it('iconOnly는 정사각형 클래스를 붙인다', () => {
    render(<Button iconOnly aria-label="닫기" />);
    expect(screen.getByRole('button', { name: '닫기' }).classList.contains('eds-button--icon')).toBe(true);
  });

  describe('href가 있으면 <a>', () => {
    it('<a>로 그리고 type은 달지 않는다. target·rel은 전달한다', () => {
      render(
        <Button href="/a" target="_blank" rel="noopener">
          이동
        </Button>,
      );
      const link = screen.getByRole('link', { name: '이동' });
      expect(link.tagName).toBe('A');
      expect(link.getAttribute('href')).toBe('/a');
      expect(link.getAttribute('type')).toBeNull();
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.classList.contains('eds-button--primary')).toBe(true);
    });

    it('disabled면 href를 빼고 role=link·aria-disabled를 달고 onClick을 부르지 않는다', () => {
      const onClick = vi.fn();
      render(
        <Button href="/a" disabled onClick={onClick}>
          이동
        </Button>,
      );
      const link = screen.getByRole('link');
      expect(link.getAttribute('href')).toBeNull();
      expect(link.getAttribute('aria-disabled')).toBe('true');
      fireEvent.click(link);
      expect(onClick).not.toHaveBeenCalled();
    });

    it('loading이면 href를 빼고 aria-busy를 단다', () => {
      render(
        <Button href="/a" loading>
          이동
        </Button>,
      );
      const link = screen.getByRole('link');
      expect(link.getAttribute('href')).toBeNull();
      expect(link.getAttribute('aria-busy')).toBe('true');
      expect(link.getAttribute('aria-disabled')).toBeNull();
      expect(link.getAttribute('tabindex')).toBe('0'); // loading 버튼처럼 포커스를 유지한다
    });

    it('disabled 링크는 포커스를 받지 않는다 (tabindex 없음)', () => {
      render(
        <Button href="/a" disabled>
          이동
        </Button>,
      );
      expect(screen.getByRole('link').getAttribute('tabindex')).toBeNull();
    });

    it('평소에는 onClick을 부른다', () => {
      const onClick = vi.fn();
      render(
        <Button href="/a" onClick={onClick}>
          이동
        </Button>,
      );
      fireEvent.click(screen.getByRole('link'));
      expect(onClick).toHaveBeenCalledTimes(1);
    });
  });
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
    render(<Button iconOnly />);
    expect(warn).not.toHaveBeenCalled();
  });

  it('이름이 없으면 개발 모드 경고를 낸다', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    // @ts-expect-error iconOnly는 aria-label 또는 aria-labelledby가 필수다
    render(<Button iconOnly />);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0]?.[0])).toContain('aria-label');
  });

  it('빈 aria-label도 이름이 없는 것으로 본다', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(<Button iconOnly aria-label="" />);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('aria-label 또는 aria-labelledby가 있으면 경고하지 않는다', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(<><Button iconOnly aria-label="닫기" /><Button iconOnly aria-labelledby="t" /></>);
    expect(warn).not.toHaveBeenCalled();
  });

  it('iconOnly가 아니면 이름이 없어도 경고하지 않는다', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(<Button>저장</Button>);
    expect(warn).not.toHaveBeenCalled();
  });

  it('링크 iconOnly도 같은 규칙이다', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    // @ts-expect-error 링크도 이름이 필수다
    render(<Button href="/a" iconOnly />);
    expect(warn).toHaveBeenCalledTimes(1);
  });
});

describe('Button href 빈 문자열 경계', () => {
  it('href=""도 링크(<a>)로 그린다', () => {
    render(<Button href="">홈</Button>);
    const link = screen.getByText('홈');
    expect(link.tagName).toBe('A');
    expect(link.getAttribute('href')).toBe('');
  });

  it('href=""여도 loading·disabled면 href를 뺀다', () => {
    render(<><Button href="" loading>a</Button><Button href="" disabled>b</Button></>);
    expect(screen.getByText('a').hasAttribute('href')).toBe(false);
    expect(screen.getByText('b').hasAttribute('href')).toBe(false);
  });
});
