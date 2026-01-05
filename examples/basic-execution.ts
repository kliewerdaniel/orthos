// ORTHOS Phase I Example: Basic Cognitive Graph Execution
// This example demonstrates the deterministic execution of a simple cognitive graph

import {
  CognitiveGraph,
  DeterministicExecutor
} from '../dist/index.js';

import {
  InputNode,
  OutputNode,
  ArithmeticNode,
  ConstantMultiplierNode
} from '../dist/index.js';

import { TraceRecorder } from '../dist/index.js';

/**
 * Create a simple cognitive graph that performs arithmetic operations
 * Flow: input -> add -> multiply -> output
 */
function createArithmeticGraph(): CognitiveGraph {
  return {
    nodes: new Map([
      // Input node unwraps input data
      ['input', new InputNode('input.v1')],

      // Add node performs addition
      ['add', new ArithmeticNode('add.v1', 'add')],

      // Multiply node multiplies result by 2
      ['multiply', new ConstantMultiplierNode('multiply.v1', 2)],

      // Output node wraps final result
      ['output', new OutputNode('output.v1')]
    ]),

    // Define the execution flow
    edges: [
      { from: 'input', to: 'add' },
      { from: 'add', to: 'multiply' },
      { from: 'multiply', to: 'output' }
    ],

    // Entry points receive initial inputs
    entry_points: ['input'],

    // Exit points produce final outputs
    exit_points: ['output']
  };
}

/**
 * Demonstrate deterministic execution
 */
async function demonstrateDeterminism() {
  console.log('🔬 ORTHOS Phase I: Deterministic Cognitive Execution Demo\n');

  const graph = createArithmeticGraph();
  const executor = new DeterministicExecutor(graph);

  // Same inputs should always produce same outputs
  const inputs = { value: { a: 3, b: 2 } };

  console.log('Input:', JSON.stringify(inputs, null, 2));
  console.log('Expected flow: ((3+2)*2) = 10\n');

  // Execute multiple times to demonstrate determinism
  for (let i = 1; i <= 3; i++) {
    console.log(`Execution #${i}:`);
    const result = await executor.execute(inputs);

    if (result.success) {
      console.log(`  ✅ Success: ${JSON.stringify(result.outputs)}`);
      console.log(`  📊 Trace steps: ${result.trace.length}`);
      console.log(`  🎯 Final confidence: ${result.trace[result.trace.length - 1]?.confidence}`);
    } else {
      console.log(`  ❌ Failed: ${result.errors.map(e => e.message).join(', ')}`);
    }
    console.log();
  }
}

/**
 * Demonstrate trace recording and replay
 */
async function demonstrateTraceReplay() {
  console.log('🔄 Trace Recording and Replay Demo\n');

  const graph = createArithmeticGraph();
  const executor = new DeterministicExecutor(graph);
  const recorder = new TraceRecorder();

  const inputs = { value: { a: 4, b: 1 } };

  // Execute and capture trace
  console.log('Original execution:');
  const result = await executor.execute(inputs);

  if (result.success) {
    console.log(`  Result: ${JSON.stringify(result.outputs)}`);
    console.log(`  Trace length: ${result.trace.length} steps`);

    // Save trace to file
    const traceFile = './examples/trace-example.json';
    recorder.record(...result.trace);
    await recorder.save_to_file(traceFile);
    console.log(`  💾 Trace saved to: ${traceFile}`);

    // Replay the trace
    console.log('\nReplaying trace:');
    const replayResult = await executor.replay(result.trace);

    if (replayResult.success) {
      console.log(`  ✅ Replay validation: PASSED`);
      console.log(`  📊 Replayed steps: ${replayResult.trace.length}`);
    } else {
      console.log(`  ❌ Replay validation: FAILED`);
      console.log(`  Errors: ${replayResult.errors.map(e => e.message).join(', ')}`);
    }
  }

  console.log();
}

/**
 * Demonstrate trace structure and analysis
 */
async function demonstrateTraceAnalysis() {
  console.log('📋 Trace Analysis Demo\n');

  const graph = createArithmeticGraph();
  const executor = new DeterministicExecutor(graph);

  const inputs = { value: { a: 5, b: 3 } };
  const result = await executor.execute(inputs);

  if (result.success) {
    console.log('Execution trace breakdown:');
    result.trace.forEach((step, index) => {
      console.log(`\nStep ${step.step}: ${step.node}`);
      console.log(`  📥 Inputs: ${JSON.stringify(step.inputs)}`);
      console.log(`  📤 Outputs: ${JSON.stringify(step.outputs)}`);
      console.log(`  🤔 Assumptions: ${step.assumptions.join(', ') || 'none'}`);
      console.log(`  🎯 Confidence: ${step.confidence}`);
      console.log(`  👨‍👧‍👦 Parents: ${step.parent_steps.join(', ') || 'none'}`);
      console.log(`  🕒 Timestamp: ${step.timestamp}`);
    });

    // Demonstrate trace validation
    const recorder = new TraceRecorder();
    recorder.record(...result.trace);
    const validation = recorder.validate_trace();

    console.log(`\n🔍 Trace validation: ${validation.valid ? 'VALID' : 'INVALID'}`);
    if (!validation.valid) {
      console.log(`Issues: ${validation.errors.join(', ')}`);
    }
  }

  console.log();
}

/**
 * Main demonstration
 */
async function main() {
  try {
    console.log('🚀 ORTHOS Cognitive System - Phase I Demonstration');
    console.log('==================================================\n');

    await demonstrateDeterminism();
    await demonstrateTraceReplay();
    await demonstrateTraceAnalysis();

    console.log('✨ All demonstrations completed successfully!');
    console.log('\nKey Phase I achievements:');
    console.log('  ✅ Deterministic execution (same inputs → same outputs)');
    console.log('  ✅ Complete trace recording and replay');
    console.log('  ✅ Topological graph execution');
    console.log('  ✅ Zero external dependencies (pure algorithmic)');
    console.log('  ✅ Comprehensive error handling');

  } catch (error) {
    console.error('❌ Demonstration failed:', error);
    process.exit(1);
  }
}

// Run the demonstration if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}