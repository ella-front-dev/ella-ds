import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// vitest는 globals가 꺼져 있으면 RTL이 자동 정리를 등록하지 못해서, 테스트마다 화면을 직접 비운다
afterEach(cleanup);
