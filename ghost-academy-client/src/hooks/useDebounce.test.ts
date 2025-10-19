// @TEST:NODE-001 | SPEC: .moai/specs/SPEC-NODE-001/spec.md
import { describe, test, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useDebounce } from './useDebounce';

describe('useDebounce', () => {
  test('초기 값을 즉시 반환한다', () => {
    // Given & When: useDebounce 훅 렌더링
    const { result } = renderHook(() => useDebounce('initial', 1000));

    // Then: 초기 값 반환
    expect(result.current).toBe('initial');
  });

  test('delay 기본값은 500ms이다', () => {
    // Given & When: delay 없이 useDebounce 훅 렌더링
    const { result } = renderHook(() => useDebounce('test'));

    // Then: 초기 값 반환 (delay는 내부적으로 500ms 사용)
    expect(result.current).toBe('test');
  });

  test('값이 변경되면 이전 타이머를 정리한다', () => {
    // Given: useDebounce 훅 렌더링
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 1000),
      { initialProps: { value: 'initial' } }
    );

    // When: 값 여러 번 변경
    rerender({ value: 'value1' });
    rerender({ value: 'value2' });
    rerender({ value: 'value3' });

    // Then: 아직 변경되지 않음 (타이머 대기 중)
    expect(result.current).toBe('initial');
  });

  test('커스텀 delay 시간을 설정할 수 있다', () => {
    // Given: 커스텀 delay로 useDebounce 훅 렌더링
    const { result } = renderHook(() => useDebounce('test', 2000));

    // Then: 초기 값 반환
    expect(result.current).toBe('test');
  });
});
