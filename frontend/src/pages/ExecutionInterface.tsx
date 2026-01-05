import React, { useState } from 'react';

interface ExecutionResult {
  success: boolean;
  outputs: Record<string, any>;
  trace: Array<{
    step: number;
    node: string;
    inputs: Record<string, any>;
    outputs: Record<string, any>;
    confidence: number;
    timestamp: string;
  }>;
  errors?: string[];
}

const ExecutionInterface: React.FC = () => {
  const [inputs, setInputs] = useState<string>('{\n  "value": {\n    "a": 3,\n    "b": 2\n  }\n}');
  const [isExecuting, setIsExecuting] = useState(false);
  const [result, setResult] = useState<ExecutionResult | null>(null);
  const [executionTime, setExecutionTime] = useState<number | null>(null);

  const executeGraph = async () => {
    setIsExecuting(true);
    setResult(null);
    const startTime = Date.now();

    try {
      // Parse inputs
      const parsedInputs = JSON.parse(inputs);

      // TODO: Replace with actual API call to ORTHOS backend
      // For now, simulate execution with mock data
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate API delay

      const mockResult: ExecutionResult = {
        success: true,
        outputs: {
          value: {
            a: parsedInputs.value?.a || 0,
            b: parsedInputs.value?.b || 0,
            result: (parsedInputs.value?.a || 0) + (parsedInputs.value?.b || 0)
          }
        },
        trace: [
          {
            step: 0,
            node: "input.v1",
            inputs: parsedInputs,
            outputs: { a: parsedInputs.value?.a || 0, b: parsedInputs.value?.b || 0 },
            confidence: 1.0,
            timestamp: new Date().toISOString()
          },
          {
            step: 1,
            node: "add.v1",
            inputs: { a: parsedInputs.value?.a || 0, b: parsedInputs.value?.b || 0 },
            outputs: { result: (parsedInputs.value?.a || 0) + (parsedInputs.value?.b || 0) },
            confidence: 1.0,
            timestamp: new Date().toISOString()
          },
          {
            step: 2,
            node: "output.v1",
            inputs: {
              a: parsedInputs.value?.a || 0,
              b: parsedInputs.value?.b || 0,
              result: (parsedInputs.value?.a || 0) + (parsedInputs.value?.b || 0)
            },
            outputs: {
              value: {
                a: parsedInputs.value?.a || 0,
                b: parsedInputs.value?.b || 0,
                result: (parsedInputs.value?.a || 0) + (parsedInputs.value?.b || 0)
              }
            },
            confidence: 1.0,
            timestamp: new Date().toISOString()
          }
        ]
      };

      setResult(mockResult);
      setExecutionTime(Date.now() - startTime);
    } catch (error) {
      setResult({
        success: false,
        outputs: {},
        trace: [],
        errors: [error instanceof Error ? error.message : 'Unknown error occurred']
      });
      setExecutionTime(Date.now() - startTime);
    } finally {
      setIsExecuting(false);
    }
  };

  const formatExecutionTime = (ms: number) => {
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  return (
    <div className="execution-interface">
      <div className="panel">
        <h2>⚡ Graph Execution</h2>
        <p>Execute cognitive graphs with inputs and view deterministic outputs and execution traces.</p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div>
            <h3>Execution Inputs</h3>
            <div className="input-group">
              <label>Input Data (JSON):</label>
              <textarea
                value={inputs}
                onChange={(e) => setInputs(e.target.value)}
                placeholder='{"value": {"a": 3, "b": 2}}'
                rows={12}
                style={{ fontFamily: 'monospace', resize: 'vertical' }}
              />
            </div>

            <button
              className="button"
              onClick={executeGraph}
              disabled={isExecuting}
              style={{ width: '100%', marginTop: '10px' }}
            >
              {isExecuting ? '🔄 Executing...' : '🚀 Execute Graph'}
            </button>
          </div>

          <div>
            <h3>Execution Results</h3>
            {result ? (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
                  <span className={`status-indicator ${result.success ? 'status-success' : 'status-error'}`}></span>
                  <span style={{ marginLeft: '8px' }}>
                    {result.success ? 'Execution Successful' : 'Execution Failed'}
                  </span>
                  {executionTime && (
                    <span style={{ marginLeft: 'auto', color: '#ccc', fontSize: '0.9em' }}>
                      {formatExecutionTime(executionTime)}
                    </span>
                  )}
                </div>

                {result.errors && result.errors.length > 0 && (
                  <div style={{ marginBottom: '15px', padding: '10px', backgroundColor: '#2a1a1a', border: '1px solid #ff4444', borderRadius: '4px' }}>
                    <h4 style={{ color: '#ff6666', margin: '0 0 5px 0' }}>Errors:</h4>
                    <ul style={{ margin: 0, paddingLeft: '20px', color: '#ffaaaa' }}>
                      {result.errors.map((error, index) => (
                        <li key={index}>{error}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="json-viewer" style={{ marginBottom: '15px' }}>
                  <h4>Outputs:</h4>
                  <pre style={{ fontSize: '0.9em', margin: '10px 0' }}>
                    {JSON.stringify(result.outputs, null, 2)}
                  </pre>
                </div>

                <div className="json-viewer">
                  <h4>Execution Trace ({result.trace.length} steps):</h4>
                  <pre style={{ fontSize: '0.9em', margin: '10px 0', maxHeight: '300px', overflowY: 'auto' }}>
                    {JSON.stringify(result.trace, null, 2)}
                  </pre>
                </div>
              </div>
            ) : isExecuting ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
                <div style={{ fontSize: '2em', marginBottom: '10px' }}>🔄</div>
                Executing cognitive graph...
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
                <div style={{ fontSize: '2em', marginBottom: '10px' }}>🎯</div>
                Ready to execute. Provide inputs and click "Execute Graph".
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExecutionInterface;