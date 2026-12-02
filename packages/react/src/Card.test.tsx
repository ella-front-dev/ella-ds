import { render, screen } from '@testing-library/react';
import type { ReactElement } from 'react';
import { describe, expect, it } from 'vitest';
import { Card } from './Card';

describe('Card', () => {
  it('기본은 그림자 sm이고 본문만 그린다', () => {
    const { container } = render(<Card>내용</Card>);
    const root = container.firstElementChild as HTMLElement;
    expect(root.tagName).toBe('DIV');
    expect(root.className).toBe('eds-card eds-card--shadow-sm');
    expect(screen.getByText('내용').className).toBe('eds-card__body');
    expect(container.querySelector('.eds-card__header')).toBeNull();
    expect(container.querySelector('.eds-card__footer')).toBeNull();
  });

  it('header·footer를 주면 영역을 그린다', () => {
    render(
      <Card header="제목" footer="버튼">
        내용
      </Card>,
    );
    expect(screen.getByText('제목').className).toBe('eds-card__header');
    expect(screen.getByText('버튼').className).toBe('eds-card__footer');
  });

  it('shadow·divided를 클래스로 반영한다', () => {
    const rootClass = (ui: ReactElement) => render(ui).container.firstElementChild?.className;
    expect(rootClass(<Card shadow="none" />)).toContain('eds-card--shadow-none');
    expect(rootClass(<Card shadow="md" />)).toContain('eds-card--shadow-md');
    expect(rootClass(<Card divided />)).toContain('eds-card--divided');
  });

  it('header·footer가 false·null이면 영역을 만들지 않는다', () => {
    const { container } = render(<Card header={false} footer={null}>내용</Card>);
    expect(container.querySelector('.eds-card__header')).toBeNull();
    expect(container.querySelector('.eds-card__footer')).toBeNull();
  });

  it('className과 속성을 그대로 전달한다', () => {
    const { container } = render(<Card className="extra" id="c1" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toContain('extra');
    expect(root.id).toBe('c1');
  });
});
