import React, { useState, useEffect } from 'react';

interface SystemMetrics {
  totalExecutions: number;
  successfulExecutions: number;
  averageConfidence: number;
  averageExecutionTime: number;
  activePersona: string;
  systemHealth: 'healthy' | 'warning' | 'critical';
  recentTraces: number;
  memoryUsage: number;
}

interface StressMetrics {
  contradiction_density: number;
  failed_validations: number;
  trace_entropy: number;
  correction_loops: number;
  average_confidence: number;
  trace_length: number;
  timestamp: string;
}

const mockMetrics: SystemMetrics = {
  totalExecutions: 1247,
  successfulExecutions: 1189,
  averageConfidence: 0.87,
  averageExecutionTime: 245,
  activePersona: 'conservative-analyst',
  systemHealth: 'healthy',
  recentTraces: 23,
  memoryUsage: 67
};

const mockStressMetrics: StressMetrics = {
  contradiction_density: 0.02,
  failed_validations: 3,
  trace_entropy: 0.15,
  correction_loops: 1,
  average_confidence: 0.87,
  trace_length: 4.2,
  timestamp: new Date().toISOString()
};

const Dashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<SystemMetrics>(mockMetrics);
  const [stressMetrics, setStressMetrics] = useState<StressMetrics>(mockStressMetrics);
  const [isLoading, setIsLoading] = useState(false);

  const refreshMetrics = async () => {
    setIsLoading(true);
    // TODO: Fetch real metrics from backend
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
  };

  useEffect(() => {
    // Auto-refresh metrics every 30 seconds
    const interval = setInterval(refreshMetrics, 30000);
    return () => clearInterval(interval);
  }, []);

  const getHealthColor = (health: string) => {
    switch (health) {
      case 'healthy': return 'status-success';
      case 'warning': return 'status-warning';
      case 'critical': return 'status-error';
      default: return 'status-info';
    }
  };

  const getStressLevel = (metric: number, thresholds: { low: number; medium: number; high: number }) => {
    if (metric <= thresholds.low) return { level: 'low', color: 'status-success' };
    if (metric <= thresholds.medium) return { level: 'medium', color: 'status-warning' };
    return { level: 'high', color: 'status-error' };
  };

  const MetricCard: React.FC<{
    title: string;
    value: string | number;
    unit?: string;
    status?: string;
    description?: string;
  }> = ({ title, value, unit, status, description }) => (
    <div className="metric-card" style={{
      backgroundColor: '#1a1a1a',
      border: '1px solid #333',
      borderRadius: '8px',
      padding: '20px',
      textAlign: 'center'
    }}>
      <div style={{ fontSize: '2em', marginBottom: '10px' }}>
        {typeof value === 'number' ? value.toLocaleString() : value}
        {unit && <span style={{ fontSize: '0.5em', color: '#ccc' }}>{unit}</span>}
      </div>
      <div style={{ fontWeight: 'bold', color: '#00d4ff', marginBottom: '5px' }}>{title}</div>
      {status && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', marginBottom: '5px' }}>
          <span className={`status-indicator ${getHealthColor(status)}`}></span>
          <span style={{ textTransform: 'capitalize' }}>{status}</span>
        </div>
      )}
      {description && <div style={{ fontSize: '0.9em', color: '#ccc' }}>{description}</div>}
    </div>
  );

  const StressIndicator: React.FC<{
    label: string;
    value: number;
    thresholds: { low: number; medium: number; high: number };
    format?: (v: number) => string;
  }> = ({ label, value, thresholds, format = (v) => v.toFixed(2) }) => {
    const stress = getStressLevel(value, thresholds);
    return (
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #333' }}>
        <span>{label}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className={`status-indicator ${stress.color}`}></span>
          <span>{format(value)}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="dashboard">
      <div className="panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>📊 System Dashboard</h2>
          <button
            className="button"
            onClick={refreshMetrics}
            disabled={isLoading}
          >
            {isLoading ? '🔄 Refreshing...' : '🔄 Refresh'}
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '30px' }}>
          <MetricCard
            title="Total Executions"
            value={metrics.totalExecutions}
            description="All-time execution count"
          />
          <MetricCard
            title="Success Rate"
            value={((metrics.successfulExecutions / metrics.totalExecutions) * 100).toFixed(1)}
            unit="%"
            description={`${metrics.successfulExecutions} successful`}
          />
          <MetricCard
            title="Average Confidence"
            value={(metrics.averageConfidence * 100).toFixed(1)}
            unit="%"
            description="Mean confidence score"
          />
          <MetricCard
            title="Avg Execution Time"
            value={metrics.averageExecutionTime}
            unit="ms"
            description="Average processing time"
          />
          <MetricCard
            title="System Health"
            value=""
            status={metrics.systemHealth}
            description="Overall system status"
          />
          <MetricCard
            title="Memory Usage"
            value={metrics.memoryUsage}
            unit="%"
            description="Current memory utilization"
          />
          <MetricCard
            title="Recent Traces"
            value={metrics.recentTraces}
            description="Traces in last 24h"
          />
          <MetricCard
            title="Active Persona"
            value={metrics.activePersona.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
            description="Current constraint system"
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div className="panel">
            <h3>🔥 Stress Metrics</h3>
            <p style={{ color: '#ccc', marginBottom: '15px' }}>
              System stress indicators - higher values may trigger reorganization
            </p>

            <StressIndicator
              label="Contradiction Density"
              value={stressMetrics.contradiction_density}
              thresholds={{ low: 0.05, medium: 0.15, high: 0.25 }}
              format={(v) => `${(v * 100).toFixed(1)}%`}
            />
            <StressIndicator
              label="Failed Validations"
              value={stressMetrics.failed_validations}
              thresholds={{ low: 2, medium: 5, high: 10 }}
            />
            <StressIndicator
              label="Trace Entropy"
              value={stressMetrics.trace_entropy}
              thresholds={{ low: 0.2, medium: 0.4, high: 0.6 }}
              format={(v) => v.toFixed(2)}
            />
            <StressIndicator
              label="Correction Loops"
              value={stressMetrics.correction_loops}
              thresholds={{ low: 1, medium: 3, high: 5 }}
            />
            <StressIndicator
              label="Average Confidence"
              value={stressMetrics.average_confidence}
              thresholds={{ low: 0.6, medium: 0.4, high: 0.2 }}
              format={(v) => `${(v * 100).toFixed(1)}%`}
            />
            <StressIndicator
              label="Average Trace Length"
              value={stressMetrics.trace_length}
              thresholds={{ low: 6, medium: 10, high: 15 }}
              format={(v) => `${v.toFixed(1)} steps`}
            />

            <div style={{ marginTop: '15px', fontSize: '0.9em', color: '#aaa' }}>
              Last updated: {new Date(stressMetrics.timestamp).toLocaleString()}
            </div>
          </div>

          <div className="panel">
            <h3>📈 Performance Trends</h3>
            <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666' }}>
              <div>
                <div style={{ fontSize: '3em', marginBottom: '10px' }}>📊</div>
                <p>Performance charts coming soon...</p>
                <p>Will show execution trends, confidence over time, and system health metrics.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="panel" style={{ marginTop: '20px' }}>
          <h3>⚙️ System Configuration</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
            <div>
              <h4>Core Settings</h4>
              <div className="json-viewer" style={{ padding: '10px' }}>
                <pre style={{ margin: 0, fontSize: '0.9em' }}>
{`{
  "determinism_required": true,
  "max_trace_length": 1000,
  "reorganization_enabled": true,
  "trace_storage_path": "./traces/",
  "default_persona": "${metrics.activePersona}"
}`}
                </pre>
              </div>
            </div>
            <div>
              <h4>Reorganization Thresholds</h4>
              <div className="json-viewer" style={{ padding: '10px' }}>
                <pre style={{ margin: 0, fontSize: '0.9em' }}>
{`{
  "contradiction_density": 0.10,
  "failed_validation_rate": 0.15,
  "trace_entropy_threshold": 0.30,
  "correction_loop_threshold": 3,
  "max_trace_length": 50,
  "min_confidence_threshold": 0.50
}`}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;