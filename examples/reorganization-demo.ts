// ORTHOS Phase III Example: Cognitive Reorganization Engine
// This example demonstrates the stress monitoring and adaptive reorganization capabilities

import {
  CognitiveReorganizationEngine,
  CognitiveGraph,
  DeterministicExecutor,
  ArithmeticNode,
  ConstantMultiplierNode,
  InputNode,
  OutputNode,
  StressMetricsAnalyzer,
  MetricsUtils,
  ReorganizationType
} from '../dist/index.js';

/**
 * Create a stress-inducing cognitive graph
 * This graph has redundant nodes and potential for high complexity
 */
function createStressedGraph(): CognitiveGraph {
  return {
    nodes: new Map([
      ['input', new InputNode('input.v1')],
      // Multiple arithmetic nodes creating redundancy
      ['add1', new ArithmeticNode('add1.v1', 'add')],
      ['add2', new ArithmeticNode('add2.v1', 'add')],
      ['add3', new ArithmeticNode('add3.v1', 'add')],
      ['multiply1', new ConstantMultiplierNode('multiply1.v1', 2)],
      ['multiply2', new ConstantMultiplierNode('multiply2.v1', 3)],
      ['output', new OutputNode('output.v1')]
    ]),
    edges: [
      // Complex web of connections creating high entropy
      { from: 'input', to: 'add1' },
      { from: 'input', to: 'add2' },
      { from: 'input', to: 'add3' },
      { from: 'add1', to: 'multiply1' },
      { from: 'add2', to: 'multiply1' },
      { from: 'add3', to: 'multiply2' },
      { from: 'multiply1', to: 'multiply2' },
      { from: 'multiply2', to: 'output' }
    ],
    entry_points: ['input'],
    exit_points: ['output']
  };
}

/**
 * Create a mock trace with high stress indicators
 */
function createHighStressTrace(): any[] {
  const trace = [];

  // Create a long trace with repeating patterns (correction loops)
  for (let i = 0; i < 12; i++) {
    trace.push({
      step: i,
      node: i % 4 === 0 ? 'add1.v1' : i % 4 === 1 ? 'add2.v1' : i % 4 === 2 ? 'multiply1.v1' : 'multiply2.v1',
      inputs: { a: 1, b: 1, result: 2 },
      outputs: { result: i % 2 === 0 ? 2 : 3 },
      assumptions: i > 8 ? ['Contradiction detected', 'Validation failed'] : ['Arithmetic operation'],
      confidence: i < 8 ? 0.9 : 0.2, // Low confidence in later steps
      timestamp: new Date(Date.now() + i * 1000).toISOString(),
      parent_steps: i > 0 ? [i - 1] : []
    });
  }

  return trace;
}

/**
 * Demonstrate the Cognitive Reorganization Engine
 */
async function demonstrateReorganization(): Promise<void> {
  console.log('🧠 ORTHOS Cognitive Reorganization Engine - Phase III Demonstration');
  console.log('========================================================================\n');

  // Create stressed system
  const stressedGraph = createStressedGraph();
  const executor = new DeterministicExecutor(stressedGraph);

  // Configure reorganization thresholds
  const thresholds = {
    contradiction_density: 0.1,
    failed_validation_rate: 0.1,
    trace_entropy_threshold: 0.6,
    correction_loop_threshold: 0.1,
    max_trace_length: 8, // Low threshold to trigger reorganization
    min_confidence_threshold: 0.5
  };

  const reorganizationEngine = new CognitiveReorganizationEngine(thresholds);

  console.log('🔬 Step 1: Analyzing System Stress');
  console.log('-----------------------------------');

  const stressTrace = createHighStressTrace();

  console.log(`Trace Length: ${stressTrace.length} steps`);
  console.log(`Low Confidence Steps: ${stressTrace.filter(s => s.confidence < 0.5).length}`);
  console.log(`Steps with Contradictions: ${stressTrace.filter(s => s.assumptions.includes('Contradiction detected')).length}\n`);

  const analysis = reorganizationEngine.analyzeTrace(stressTrace);

  console.log('📊 Stress Analysis Results:');
  console.log(`Should Reorganize: ${analysis.should_reorganize ? 'YES' : 'NO'}`);
  console.log(`Stress Level: ${(MetricsUtils.calculateStressLevel(analysis.stress_metrics, thresholds) * 100).toFixed(1)}%`);
  console.log(`Primary Stress Source: ${MetricsUtils.identifyPrimaryStressSource(analysis.stress_metrics, thresholds)}\n`);

  if (analysis.should_reorganize && analysis.reorganization_plan) {
    console.log('🔄 Step 2: Executing Reorganization Plan');
    console.log('----------------------------------------');

    const reorganizedGraph = reorganizationEngine.reorganize(stressedGraph, analysis.reorganization_plan);

    console.log('\n📈 Step 3: Comparing Graph Complexity');
    console.log('-------------------------------------');

    const originalComplexity = {
      nodes: stressedGraph.nodes.size,
      edges: stressedGraph.edges.length
    };

    const reorganizedComplexity = {
      nodes: reorganizedGraph.nodes.size,
      edges: reorganizedGraph.edges.length
    };

    console.log('Original Graph:');
    console.log(`  Nodes: ${originalComplexity.nodes}`);
    console.log(`  Edges: ${originalComplexity.edges}`);

    console.log('Reorganized Graph:');
    console.log(`  Nodes: ${reorganizedComplexity.nodes}`);
    console.log(`  Edges: ${reorganizedComplexity.edges}`);

    const nodeReduction = ((originalComplexity.nodes - reorganizedComplexity.nodes) / originalComplexity.nodes * 100).toFixed(1);
    const edgeReduction = ((originalComplexity.edges - reorganizedComplexity.edges) / originalComplexity.edges * 100).toFixed(1);

    console.log(`Node Reduction: ${nodeReduction}%`);
    console.log(`Edge Reduction: ${edgeReduction}%\n`);

    console.log('🏆 Step 4: Testing Reorganized System');
    console.log('-------------------------------------');

    try {
      const testResult = await executor.execute({ value: { a: 2, b: 1 } });
      console.log(`Execution Success: ${testResult.success}`);
      console.log(`Trace Length: ${testResult.trace.length} steps`);
      console.log(`Final Confidence: ${testResult.trace[testResult.trace.length - 1]?.confidence}`);
    } catch (error) {
      console.log(`Execution failed: ${error}`);
    }
  }

  console.log('\n📋 Step 5: Reorganization History');
  console.log('----------------------------------');

  const history = reorganizationEngine.getReorganizationHistory();
  console.log(`Total Reorganizations: ${history.length}`);

  if (history.length > 0) {
    console.log('\nReorganization Actions:');
    history.forEach((action, index) => {
      console.log(`  ${index + 1}. ${action.type.replace('_', ' ').toUpperCase()}: ${action.target}`);
      console.log(`     Reason: ${action.reason}`);
      console.log(`     Timestamp: ${action.timestamp}\n`);
    });
  }

  console.log('✨ Reorganization demonstration completed!');
  console.log('\nKey Phase III achievements:');
  console.log('  ✅ Stress monitoring and analysis');
  console.log('  ✅ Adaptive graph reorganization');
  console.log('  ✅ Risk assessment and safety measures');
  console.log('  ✅ Complexity reduction algorithms');
  console.log('  ✅ Self-healing system capabilities');
}

/**
 * Demonstrate stress metrics analysis
 */
function demonstrateStressMetrics(): void {
  console.log('\n📊 Stress Metrics Analysis Demo');
  console.log('================================');

  const thresholds = {
    contradiction_density: 0.1,
    failed_validation_rate: 0.1,
    trace_entropy_threshold: 0.8,
    correction_loop_threshold: 0.1,
    max_trace_length: 5,
    min_confidence_threshold: 0.2
  };

  const analyzer = new StressMetricsAnalyzer(thresholds);

  // Test different stress scenarios
  const scenarios = [
    {
      name: 'Normal Operation',
      metrics: {
        contradiction_density: 0.0,
        failed_validations: 0,
        trace_entropy: 0.3,
        correction_loops: 0,
        average_confidence: 0.9,
        trace_length: 4,
        timestamp: new Date().toISOString()
      }
    },
    {
      name: 'High Entropy Stress',
      metrics: {
        contradiction_density: 0.05,
        failed_validations: 1,
        trace_entropy: 0.9,
        correction_loops: 1,
        average_confidence: 0.6,
        trace_length: 6,
        timestamp: new Date().toISOString()
      }
    },
    {
      name: 'Critical Stress',
      metrics: {
        contradiction_density: 0.8,
        failed_validations: 5,
        trace_entropy: 0.95,
        correction_loops: 3,
        average_confidence: 0.1,
        trace_length: 12,
        timestamp: new Date().toISOString()
      }
    }
  ];

  scenarios.forEach(scenario => {
    const stressLevel = MetricsUtils.calculateStressLevel(scenario.metrics, thresholds);
    const primarySource = MetricsUtils.identifyPrimaryStressSource(scenario.metrics, thresholds);
    const shouldReorganize = analyzer.shouldReorganize(scenario.metrics);

    console.log(`\n${scenario.name}:`);
    console.log(`  Stress Level: ${(stressLevel * 100).toFixed(1)}%`);
    console.log(`  Primary Source: ${primarySource}`);
    console.log(`  Should Reorganize: ${shouldReorganize ? 'YES' : 'NO'}`);
  });
}

// Run the demonstration
if (import.meta.url === `file://${process.argv[1]}`) {
  demonstrateReorganization()
    .then(() => demonstrateStressMetrics())
    .catch(console.error);
}