import { DATE_INPUT_CLASS_NAME } from '@ella-ds/core';
import { Input } from './Input';
import type { InputProps } from './Input';

export interface DateInputProps extends Omit<InputProps, 'type' | 'trim' | 'counter' | 'min' | 'max'> {
  // 고를 수 있는 가장 이른·늦은 날짜 ('YYYY-MM-DD')
  min?: string;
  max?: string;
}

// 브라우저 기본 <input type="date">를 Input으로 감싼다 (라벨·도움말·오류·rules·크기는 Input과 같다)
// 달력 팝업은 브라우저 것을 쓴다. value와 onChange의 event.target.value는 'YYYY-MM-DD' 문자열, 비었으면 ''
export function DateInput({ className, ...rest }: DateInputProps) {
  return <Input {...rest} type="date" className={[DATE_INPUT_CLASS_NAME, className].filter(Boolean).join(' ')} />;
}
