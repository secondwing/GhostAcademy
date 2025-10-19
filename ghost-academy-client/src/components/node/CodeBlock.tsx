// @CODE:NODE-001:UI | SPEC: .moai/specs/SPEC-NODE-001/spec.md | TEST: src/components/node/CodeBlock.test.tsx
/**
 * CodeBlock Component
 *
 * Web Workers를 사용한 샌드박스 JavaScript 코드 실행
 *
 * @param initialCode - 초기 코드 내용
 */
import { useState } from 'react';

interface CodeBlockProps {
  initialCode?: string;
}

interface CodeOutput {
  result?: unknown;
  error?: string;
}

const CodeBlock = ({ initialCode = '' }: CodeBlockProps) => {
  const [code, setCode] = useState(initialCode);
  const [output, setOutput] = useState<CodeOutput | null>(null);
  const [loading, setLoading] = useState(false);

  const runCode = () => {
    setLoading(true);
    setOutput(null);

    // Web Worker 생성
    const worker = new Worker('/code-worker.js');

    // 코드 실행 요청
    worker.postMessage({ code, timeout: 5000 });

    // 결과 수신 핸들러
    worker.onmessage = (e) => {
      setOutput(e.data);
      setLoading(false);
      worker.terminate();
    };

    // 에러 핸들러
    worker.onerror = (err) => {
      setOutput({ error: err.message });
      setLoading(false);
      worker.terminate();
    };
  };

  return (
    <div className="code-block" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* 코드 입력 영역 */}
      <textarea
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="JavaScript 코드 입력..."
        style={{
          width: '100%',
          height: '200px',
          padding: '1rem',
          fontFamily: 'monospace',
          fontSize: '14px',
          border: '1px solid #ccc',
          borderRadius: '4px',
        }}
      />

      {/* 실행 버튼 */}
      <button
        onClick={runCode}
        disabled={loading}
        style={{
          padding: '0.5rem 1rem',
          cursor: loading ? 'not-allowed' : 'pointer',
          backgroundColor: loading ? '#ccc' : '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
        }}
      >
        {loading ? '실행 중...' : '실행'}
      </button>

      {/* 실행 결과 출력 */}
      {output && (
        <pre
          data-testid="code-output"
          className={output.error ? 'error' : 'success'}
          style={{
            padding: '1rem',
            backgroundColor: output.error ? '#ffebee' : '#e8f5e9',
            color: output.error ? '#c62828' : '#2e7d32',
            border: `1px solid ${output.error ? '#ef5350' : '#66bb6a'}`,
            borderRadius: '4px',
            overflow: 'auto',
          }}
        >
          {output.result !== undefined ? String(output.result) : output.error}
        </pre>
      )}
    </div>
  );
};

export default CodeBlock;
