// @CODE:NODE-001:UI | SPEC: .moai/specs/SPEC-NODE-001/spec.md | TEST: src/hooks/useDebounce.test.ts
/**
 * useDebounce Hook
 *
 * 값 변경을 지연시켜 과도한 업데이트를 방지합니다.
 *
 * @param value - Debounce할 값
 * @param delay - 지연 시간 (ms), 기본값: 500ms
 * @returns Debounced 값
 */
import { useEffect, useState } from 'react';

export const useDebounce = <T,>(value: T, delay: number = 500): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    // delay 시간 후에 값 갱신
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // cleanup: 이전 타이머 취소 (값이 다시 변경되면)
    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
};
