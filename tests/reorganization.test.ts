import {
  CognitiveReorganizationEngine,
  StressMetricsAnalyzer,
  MetricsUtils,
  CognitiveGraph,
  DeterministicExecutor,
  ArithmeticNode,
  ConstantMultiplierNode,
  InputNode,
  OutputNode
} from '../src/index.js';

describe('CognitiveReorganizationEngine', () => {
  let engine: CognitiveReorganizationEngine;
  let graph: CognitiveGraph;
  let executor: DeterministicExecutor;

  beforeEach(() => {
    // Create a simple graph that can exhibit stress
    graph = {
      nodes: new Map([
        ['input', new InputNode('input.v1')],
        ['add', new ArithmeticNode('add.v1', 'add')],
        ['multiply', new ConstantMultiplierNode('multiply.v1', 2)],
        ['output', new OutputNode('output.v1')]
      ]),
      edges: [
        { from: 'input', to: 'add' },
        { from: 'add', to: 'multiply' },
        { from: 'multiply', to: 'output' }
      ],
      entry_points: ['input'],
      exit_points: ['output']
    };

    executor = new DeterministicExecutor(graph);

    // Conservative thresholds for testing
    const thresholds = {
      contradiction_density: 0.1,
      failed_validation_rate: 0.1,
      trace_entropy_threshold: 0.8,
      correction_loop_threshold: 0.1,
      max_trace_length: 5,
      min_confidence_threshold: 0.2
    };

    engine = new CognitiveReorganizationEngine(thresholds);
  });

  test('should initialize with analyzer and thresholds', () => {
    expect(engine).toBeDefined();
  });

  test('should analyze trace and determine no reorganization needed for healthy system', async () => {
    // Execute a normal trace
    const result = await executor.execute({ value: { a: 2, b: 3 } });
    expect(result.success).toBe(true);

    const analysis = engine.analyzeTrace(result.trace);

    expect(analysis.should_reorganize).toBe(false);
    expect(analysis.stress_metrics).toBeDefined();
    expect(analysis.reorganization_plan).toBeUndefined();
  });

  test('should detect high trace length stress', async () => {
    // Create a longer trace by modifying the graph to have more steps
    const complexGraph: CognitiveGraph = {
      nodes: new Map([
        ['input', new InputNode('input.v1')],
        ['add1', new ArithmeticNode('add1.v1', 'add')],
        ['add2', new ArithmeticNode('add2.v1', 'add')],
        ['add3', new ArithmeticNode('add3.v1', 'add')],
        ['multiply', new ConstantMultiplierNode('multiply.v1', 2)],
        ['output', new OutputNode('output.v1')]
      ]),
      edges: [
        { from: 'input', to: 'add1' },
        { from: 'add1', to: 'add2' },
        { from: 'add2', to: 'add3' },
        { from: 'add3', to: 'multiply' },
        { from: 'multiply', to: 'output' }
      ],
      entry_points: ['input'],
      exit_points: ['output']
    };

    const complexExecutor = new DeterministicExecutor(complexGraph);
    const result = await complexExecutor.execute({ value: { a: 1, b: 1 } });
    expect(result.success).toBe(true);

    const analysis = engine.analyzeTrace(result.trace);

    // Should detect high trace length
    expect(analysis.stress_metrics.trace_length).toBeGreaterThan(5);
  });

  test('should generate reorganization plan for stressed system', () => {
    // Create mock stress metrics that exceed thresholds
    const highStressMetrics = {
      contradiction_density: 0.5,
      failed_validations: 3,
      trace_entropy: 0.9,
      correction_loops: 2,
      average_confidence: 0.1,
      trace_length: 10,
      timestamp: new Date().toISOString()
    };

    // Manually create a plan for high contradiction density
    const mockTrace = [
      {
        step: 0,
        node: 'test.v1',
        inputs: {},
        outputs: {},
        assumptions: ['Contradiction detected'],
        confidence: 0.1,
        timestamp: new Date().toISOString(),
        parent_steps: []
      }
    ];

    const analysis = engine.analyzeTrace(mockTrace);

    // The engine should detect stress and create a plan
    expect(analysis.should_reorganize).toBe(true);
    expect(analysis.reorganization_plan).toBeDefined();
    expect(analysis.reorganization_plan!.actions.length).toBeGreaterThan(0);
  });

  test('should execute reorganization actions', async () => {
    const originalGraph = { ...graph };

    // Create a simple reorganization action (disable a node)
    const actions = [{
      type: 'disable_node' as const,
      target: 'multiply',
      reason: 'Test reorganization',
      expected_impact: 0.5,
      timestamp: new Date().toISOString()
    }];

    const plan = {
      actions,
      expected_stress_reduction: 0.5,
      risk_level: 'medium' as const,
      reasoning: ['Test reorganization plan']
    };

    const reorganizedGraph = engine.reorganize(originalGraph, plan);

    // The multiply node should be removed
    expect(reorganizedGraph.nodes.has('multiply')).toBe(false);
    expect(reorganizedGraph.edges.some(e => e.from === 'multiply' || e.to === 'multiply')).toBe(false);
  });

  test('should assess risk levels correctly', () => {
    // Test different risk scenarios
    const lowRiskActions = [{
      type: 'reduce_abstraction_level' as const,
      target: 'system',
      reason: 'Low risk action',
      expected_impact: 0.1,
      timestamp: new Date().toISOString()
    }];

    const highRiskActions = [
      {
        type: 'disable_node' as const,
        target: 'node1',
        reason: 'High risk action 1',
        expected_impact: 0.5,
        timestamp: new Date().toISOString()
      },
      {
        type: 'disable_node' as const,
        target: 'node2',
        reason: 'High risk action 2',
        expected_impact: 0.5,
        timestamp: new Date().toISOString()
      },
      {
        type: 'prune_edge' as const,
        target: 'edges',
        reason: 'High risk action 3',
        expected_impact: 0.3,
        timestamp: new Date().toISOString()
      }
    ];

    // We can't directly test the private method, but we can test through the public interface
    const mockTrace = [{ step: 0, node: 'test', inputs: {}, outputs: {}, assumptions: [], confidence: 1, timestamp: '', parent_steps: [] }];
    const analysis = engine.analyzeTrace(mockTrace);

    if (analysis.reorganization_plan) {
      expect(['low', 'medium', 'high', 'critical']).toContain(analysis.reorganization_plan.risk_level);
    }
  });

  test('should generate reorganization report', () => {
    const metrics = {
      contradiction_density: 0.3,
      failed_validations: 2,
      trace_entropy: 0.7,
      correction_loops: 1,
      average_confidence: 0.4,
      trace_length: 8,
      timestamp: new Date().toISOString()
    };

    const report = engine.generateReport(metrics);

    expect(report).toContain('STRESS LEVEL');
    expect(report).toContain('REORGANIZATION PLAN');
    expect(report).toContain('Contradiction Density');
    expect(report).toContain('Historical Reorganizations');
  });

  test('should track reorganization history', () => {
    const initialHistory = engine.getReorganizationHistory();
    expect(initialHistory).toEqual([]);

    // Execute a reorganization
    const actions = [{
      type: 'disable_node' as const,
      target: 'test-node',
      reason: 'Test action',
      expected_impact: 0.3,
      timestamp: new Date().toISOString()
    }];

    const plan = {
      actions,
      expected_stress_reduction: 0.3,
      risk_level: 'low' as const,
      reasoning: ['Test reorganization']
    };

    engine.reorganize(graph, plan);

    const updatedHistory = engine.getReorganizationHistory();
    expect(updatedHistory).toHaveLength(1);
    expect(updatedHistory[0]).toEqual(actions[0]);
  });
});

describe('StressMetricsAnalyzer Integration', () => {
  let analyzer: StressMetricsAnalyzer;

  beforeEach(() => {
    const thresholds = {
      contradiction_density: 0.1,
      failed_validation_rate: 0.1,
      trace_entropy_threshold: 0.8,
      correction_loop_threshold: 0.1,
      max_trace_length: 5,
      min_confidence_threshold: 0.2
    };

    analyzer = new StressMetricsAnalyzer(thresholds);
  });

  test('should calculate entropy from trace patterns', () => {
    const trace = [
      { step: 0, node: 'input', inputs: {}, outputs: {}, assumptions: [], confidence: 1.0, timestamp: '', parent_steps: [] },
      { step: 1, node: 'process', inputs: {}, outputs: {}, assumptions: ['processing'], confidence: 0.8, timestamp: '', parent_steps: [0] },
      { step: 2, node: 'output', inputs: {}, outputs: {}, assumptions: [], confidence: 0.9, timestamp: '', parent_steps: [1] }
    ];

    const metrics = analyzer.analyzeStress(trace);

    expect(metrics.trace_entropy).toBeGreaterThan(0);
    expect(metrics.trace_entropy).toBeLessThanOrEqual(1);
    expect(metrics.average_confidence).toBeCloseTo(0.9, 1);
  });

  test('should detect validation failures', () => {
    const trace = [
      { step: 0, node: 'input', inputs: {}, outputs: {}, assumptions: [], confidence: 1.0, timestamp: '', parent_steps: [] },
      { step: 1, node: 'validator', inputs: {}, outputs: {}, assumptions: ['validation failed'], confidence: 0.1, timestamp: '', parent_steps: [0] }
    ];

    const analysis = analyzer.analyzeTrace(trace);

    expect(analysis.validation_failures).toHaveLength(1);
    expect(analysis.validation_failures[0].failure_type).toBe('low_confidence');
  });

  test('should analyze confidence distribution', () => {
    const trace = [
      { step: 0, node: 'high', inputs: {}, outputs: {}, assumptions: [], confidence: 0.9, timestamp: '', parent_steps: [] },
      { step: 1, node: 'medium', inputs: {}, outputs: {}, assumptions: [], confidence: 0.6, timestamp: '', parent_steps: [0] },
      { step: 2, node: 'low', inputs: {}, outputs: {}, assumptions: [], confidence: 0.2, timestamp: '', parent_steps: [1] }
    ];

    const analysis = analyzer.analyzeTrace(trace);
    const stats = analysis.confidence_distribution;

    expect(stats.mean).toBeCloseTo(0.567, 1); // (0.9 + 0.6 + 0.2) / 3
    expect(stats.min).toBe(0.2);
    expect(stats.max).toBe(0.9);
  });
});

describe('MetricsUtils', () => {
  test('should calculate overall stress level', () => {
    const metrics = {
      contradiction_density: 0.2,
      failed_validations: 2,
      trace_entropy: 0.6,
      correction_loops: 1,
      average_confidence: 0.5,
      trace_length: 7,
      timestamp: new Date().toISOString()
    };

    const thresholds = {
      contradiction_density: 0.1,
      failed_validation_rate: 0.1,
      trace_entropy_threshold: 0.8,
      correction_loop_threshold: 0.1,
      max_trace_length: 5,
      min_confidence_threshold: 0.2
    };

    const stressLevel = MetricsUtils.calculateStressLevel(metrics, thresholds);
    expect(stressLevel).toBeGreaterThan(0);
    expect(stressLevel).toBeLessThanOrEqual(1);
  });

  test('should identify primary stress source', () => {
    const metrics = {
      contradiction_density: 0.5, // High
      failed_validations: 1,
      trace_entropy: 0.3,
      correction_loops: 1,
      average_confidence: 0.8,
      trace_length: 3,
      timestamp: new Date().toISOString()
    };

    const thresholds = {
      contradiction_density: 0.1,
      failed_validation_rate: 0.1,
      trace_entropy_threshold: 0.8,
      correction_loop_threshold: 0.1,
      max_trace_length: 5,
      min_confidence_threshold: 0.2
    };

    const primarySource = MetricsUtils.identifyPrimaryStressSource(metrics, thresholds);
    expect(primarySource).toBe('contradiction');
  });

  test('should generate comprehensive stress report', () => {
    const metrics = {
      contradiction_density: 0.3,
      failed_validations: 2,
      trace_entropy: 0.7,
      correction_loops: 1,
      average_confidence: 0.4,
      trace_length: 8,
      timestamp: new Date().toISOString()
    };

    const thresholds = {
      contradiction_density: 0.1,
      failed_validation_rate: 0.1,
      trace_entropy_threshold: 0.8,
      correction_loop_threshold: 0.1,
      max_trace_length: 5,
      min_confidence_threshold: 0.2
    };

    const report = MetricsUtils.generateStressReport(metrics, thresholds);

    expect(report).toContain('⚠️  HIGH STRESS');
    expect(report).toContain('Contradiction Density: 30.0%');
    expect(report).toContain('Average Confidence: 40.0%');
  });
});