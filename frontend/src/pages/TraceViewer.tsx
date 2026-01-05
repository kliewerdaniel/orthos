import React, { useState } from 'react';

interface TraceStep {
  step: number;
  node: string;
  inputs: Record<string, any>;
  outputs: Record<string, any>;
  assumptions: string[];
  confidence: number;
  timestamp: string;
  parent_steps: number[];
}

const mockTraces: TraceStep[][] = [
  [
    {
      step: 0,
      node: "input.v1",
      inputs: { value: { a: 3, b: 2 } },
      outputs: { a: 3, b: 2 },
      assumptions: [],
      confidence: 1.0,
      timestamp: "2026-01-05T20:40:34.676Z",
      parent_steps: []
    },
    {
      step: 1,
      node: "add.v1",
      inputs: { a: 3, b: 2 },
      outputs: { result: 5 },
      assumptions: ["Arithmetic operation: 3 + 2 = 5"],
      confidence: 1.0,
      timestamp: "2026-01-05T20:40:34.677Z",
      parent_steps: [0]
    },
    {
      step: 2,
      node: "output.v1",
      inputs: { a: 3, b: 2, result: 5 },
      outputs: { value: { a: 3, b: 2, result: 5 } },
      assumptions: [],
      confidence: 1.0,
      timestamp: "2026-01-05T20:40:34.678Z",
      parent_steps: [1]
    }
  ],
  [
    {
      step: 0,
      node: "input.v1",
      inputs: { value: { a: 10, b: 7 } },
      outputs: { a: 10, b: 7 },
      assumptions: [],
      confidence: 1.0,
      timestamp: "2026-01-05T20:41:15.123Z",
      parent_steps: []
    },
    {
      step: 1,
      node: "multiply.v1",
      inputs: { a: 10, b: 7 },
      outputs: { result: 70 },
      assumptions: ["Multiplication: 10 × 7 = 70"],
      confidence: 1.0,
      timestamp: "2026-01-05T20:41:15.124Z",
      parent_steps: [0]
    },
    {
      step: 2,
      node: "validator.consistency.v1",
      inputs: { result: 70, expected_range: { min: 0, max: 1000 } },
      outputs: { validation_result: "PASS", confidence_boost: 0.1 },
      assumptions: ["Result 70 is within expected range [0, 1000]"],
      confidence: 0.95,
      timestamp: "2026-01-05T20:41:15.125Z",
      parent_steps: [1]
    },
    {
      step: 3,
      node: "output.v1",
      inputs: { a: 10, b: 7, result: 70, validation: "PASS" },
      outputs: { value: { a: 10, b: 7, result: 70, validated: true } },
      assumptions: [],
      confidence: 0.95,
      timestamp: "2026-01-05T20:41:15.126Z",
      parent_steps: [1, 2]
    }
  ]
];

const TraceViewer: React.FC = () => {
  const [traces, setTraces] = useState<TraceStep[][]>(mockTraces);
  const [selectedTrace, setSelectedTrace] = useState<number>(0);
  const [selectedStep, setSelectedStep] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<'timeline' | 'graph'>('timeline');

  const currentTrace = traces[selectedTrace] || [];
  const selectedStepData = selectedStep !== null ? currentTrace[selectedStep] : null;

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.9) return '#00ff00';
    if (confidence >= 0.7) return '#ffff00';
    if (confidence >= 0.5) return '#ffaa00';
    return '#ff4444';
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const renderTimelineView = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {currentTrace.map((step, index) => (
        <div
          key={step.step}
          className={`trace-step ${selectedStep === index ? 'selected' : ''}`}
          style={{
            padding: '15px',
            border: `2px solid ${selectedStep === index ? '#00d4ff' : '#333'}`,
            borderRadius: '8px',
            backgroundColor: selectedStep === index ? '#1a2a3a' : '#2a2a2a',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}
          onClick={() => setSelectedStep(index)}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '1.2em', fontWeight: 'bold', color: '#00d4ff' }}>
                Step {step.step}
              </span>
              <span style={{
                backgroundColor: getConfidenceColor(step.confidence),
                color: '#000',
                padding: '2px 8px',
                borderRadius: '12px',
                fontSize: '0.8em',
                fontWeight: 'bold'
              }}>
                {(step.confidence * 100).toFixed(0)}%
              </span>
            </div>
            <div style={{ color: '#ccc', fontSize: '0.9em' }}>
              {formatTimestamp(step.timestamp)}
            </div>
          </div>

          <div style={{ marginBottom: '10px' }}>
            <strong style={{ color: '#00d4ff' }}>{step.node}</strong>
          </div>

          {step.parent_steps.length > 0 && (
            <div style={{ marginBottom: '10px', fontSize: '0.9em', color: '#aaa' }}>
              Parent steps: {step.parent_steps.join(', ')}
            </div>
          )}

          {step.assumptions.length > 0 && (
            <div style={{ marginBottom: '10px' }}>
              <div style={{ color: '#ffaa00', fontSize: '0.9em' }}>Assumptions:</div>
              <ul style={{ margin: '5px 0', paddingLeft: '20px' }}>
                {step.assumptions.map((assumption, i) => (
                  <li key={i} style={{ color: '#ccc', fontSize: '0.9em' }}>{assumption}</li>
                ))}
              </ul>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div>
              <div style={{ color: '#ff6666', fontSize: '0.9em', marginBottom: '5px' }}>INPUTS:</div>
              <div className="json-viewer" style={{ fontSize: '0.8em', padding: '8px' }}>
                <pre style={{ margin: 0, fontSize: '0.8em' }}>
                  {JSON.stringify(step.inputs, null, 2)}
                </pre>
              </div>
            </div>
            <div>
              <div style={{ color: '#66ff66', fontSize: '0.9em', marginBottom: '5px' }}>OUTPUTS:</div>
              <div className="json-viewer" style={{ fontSize: '0.8em', padding: '8px' }}>
                <pre style={{ margin: 0, fontSize: '0.8em' }}>
                  {JSON.stringify(step.outputs, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderGraphView = () => (
    <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
      <div style={{ fontSize: '3em', marginBottom: '20px' }}>📊</div>
      <p>Graph visualization coming soon...</p>
      <p>Will show execution flow with node connections and confidence levels.</p>
    </div>
  );

  return (
    <div className="trace-viewer">
      <div className="panel">
        <h2>🔍 Trace Viewer</h2>
        <p>Explore cognitive trace objects (CTOs) - the primary artifact of ORTHOS executions.</p>

        <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
          <div style={{ flex: '0 0 250px' }}>
            <h3>Available Traces</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {traces.map((trace, index) => (
                <div
                  key={index}
                  className={`trace-item ${selectedTrace === index ? 'selected' : ''}`}
                  style={{
                    padding: '10px',
                    border: `1px solid ${selectedTrace === index ? '#00d4ff' : '#555'}`,
                    borderRadius: '4px',
                    backgroundColor: selectedTrace === index ? '#1a2a3a' : '#2a2a2a',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onClick={() => {
                    setSelectedTrace(index);
                    setSelectedStep(null);
                  }}
                >
                  <div style={{ fontWeight: 'bold', color: selectedTrace === index ? '#00d4ff' : '#fff' }}>
                    Trace #{index + 1}
                  </div>
                  <div style={{ fontSize: '0.9em', color: '#ccc' }}>
                    {trace.length} steps • {formatTimestamp(trace[0]?.timestamp || '')}
                  </div>
                  <div style={{ fontSize: '0.8em', color: '#aaa', marginTop: '5px' }}>
                    Final confidence: {(trace[trace.length - 1]?.confidence * 100 || 0).toFixed(0)}%
                  </div>
                </div>
              ))}
            </div>

            <button
              className="button"
              style={{ width: '100%', marginTop: '15px' }}
              onClick={() => {
                // TODO: Load traces from backend
                console.log('Loading traces...');
              }}
            >
              📁 Load Traces
            </button>
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <h3>Trace #{selectedTrace + 1} ({currentTrace.length} steps)</h3>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  className={`button ${viewMode === 'timeline' ? 'active' : ''}`}
                  onClick={() => setViewMode('timeline')}
                >
                  📋 Timeline
                </button>
                <button
                  className={`button ${viewMode === 'graph' ? 'active' : ''}`}
                  onClick={() => setViewMode('graph')}
                >
                  🔗 Graph
                </button>
              </div>
            </div>

            <div style={{ height: '600px', overflowY: 'auto', border: '1px solid #333', borderRadius: '4px', padding: '15px' }}>
              {viewMode === 'timeline' ? renderTimelineView() : renderGraphView()}
            </div>
          </div>
        </div>

        {selectedStepData && (
          <div className="panel" style={{ marginTop: '20px' }}>
            <h3>Step {selectedStepData.step} Details: {selectedStepData.node}</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div>
                <h4>Inputs</h4>
                <div className="json-viewer">
                  <pre style={{ fontSize: '0.9em', margin: '10px 0' }}>
                    {JSON.stringify(selectedStepData.inputs, null, 2)}
                  </pre>
                </div>
              </div>
              <div>
                <h4>Outputs</h4>
                <div className="json-viewer">
                  <pre style={{ fontSize: '0.9em', margin: '10px 0' }}>
                    {JSON.stringify(selectedStepData.outputs, null, 2)}
                  </pre>
                </div>
              </div>
            </div>
            {selectedStepData.assumptions.length > 0 && (
              <div style={{ marginTop: '20px' }}>
                <h4>Assumptions</h4>
                <ul>
                  {selectedStepData.assumptions.map((assumption, i) => (
                    <li key={i}>{assumption}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TraceViewer;