import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Button, buttonClassName } from './Button';

describe('buttonClassName', () => {
  it('기본값은 Button과 같다', () => {
    expect(buttonClassName()).toBe('eds-button eds-button--primary eds-button--md');
  });

  it('옵션을 주면 Button과 같은 클래스를 낸다', () => {
    render(<Button variant="danger" size="lg" fullWidth iconOnly aria-label="삭제" />);
    expect(buttonClassName({ variant: 'danger', size: 'lg', fullWidth: true, iconOnly: true })).toBe(
      screen.getByRole('button').className,
    );
  });
});
