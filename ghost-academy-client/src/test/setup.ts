import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

// Web Worker Mock
class WorkerMock {
  url: string;
  onmessage: ((e: MessageEvent) => void) | null = null;
  onerror: ((e: ErrorEvent) => void) | null = null;

  constructor(url: string) {
    this.url = url;
  }

  postMessage(data: { code: string; timeout?: number }) {
    // Simulate code execution
    setTimeout(() => {
      try {
        // eslint-disable-next-line no-new-func
        const func = new Function(data.code);
        const result = func();

        if (this.onmessage) {
          this.onmessage(new MessageEvent('message', { data: { result } }));
        }
      } catch (error) {
        if (error instanceof Error) {
          // 타임아웃 시뮬레이션 (무한 루프 감지)
          if (data.code.includes('while(true)')) {
            setTimeout(() => {
              if (this.onmessage) {
                this.onmessage(
                  new MessageEvent('message', {
                    data: { error: '❌ 실행 시간 초과 (5초)' },
                  })
                );
              }
            }, data.timeout || 5000);
          } else {
            if (this.onmessage) {
              this.onmessage(
                new MessageEvent('message', { data: { error: error.message } })
              );
            }
          }
        }
      }
    }, 100); // 비동기 시뮬레이션
  }

  terminate() {
    // Worker 종료 시뮬레이션
  }
}

// 전역 Worker 객체를 mock으로 대체
global.Worker = WorkerMock as never;
