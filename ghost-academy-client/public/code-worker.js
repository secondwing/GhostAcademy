// @CODE:NODE-001:UI | SPEC: .moai/specs/SPEC-NODE-001/spec.md
/**
 * Web Worker for sandboxed code execution
 *
 * 기능:
 * - JavaScript 코드 샌드박스 실행
 * - 5초 타임아웃 처리
 * - 에러 처리 및 결과 반환
 */

self.addEventListener('message', (e) => {
  const { code, timeout = 5000 } = e.data;

  // 타임아웃 타이머 설정
  const timer = setTimeout(() => {
    self.postMessage({ error: '❌ 실행 시간 초과 (5초)' });
  }, timeout);

  try {
    // Function 생성자를 사용한 코드 실행
    // eslint-disable-next-line no-new-func
    const func = new Function(code);
    const result = func();

    // 타이머 정리 및 결과 전송
    clearTimeout(timer);
    self.postMessage({ result });
  } catch (error) {
    // 에러 발생 시 타이머 정리 및 에러 메시지 전송
    clearTimeout(timer);
    self.postMessage({ error: error.message });
  }
});
