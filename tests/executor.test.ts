import { DeterministicExecutor } from '../src/kernel/executor.js';
import { CognitiveGraph } from '../src/types/index.js';
import { IdentityNode, InputNode, OutputNode, ArithmeticNode } from '../src/nodes/base.js';

describe('DeterministicExecutor', () => {
  let graph: CognitiveGraph;
  let executor: DeterministicExecutor;

  beforeEach(() => {
    // Create a simple linear graph: input -> add -> multiply -> output
    graph = {
      nodes: new Map([
        ['input', new InputNode('input.v1')],
        ['add', new ArithmeticNode('add.v1', 'add')],
        ['multiply', new ArithmeticNode('multiply.v1', 'multiply')],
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
  });

  test('should execute simple linear graph correctly', async () => {
    const inputs = { value: { a: 3, b: 2 } };
    const result = await executor.execute(inputs);

    expect(result.success).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.outputs).toEqual({ value: { a: 3, b: 2, result: 6 } }); // 3*2 = 6, all data accumulated and wrapped
    expect(result.trace).toHaveLength(4);
  });

  test('should produce deterministic results', async () => {
    const inputs = { value: { a: 5, b: 3 } };

    // Execute multiple times
    const result1 = await executor.execute(inputs);
    const result2 = await executor.execute(inputs);
    const result3 = await executor.execute(inputs);

    // All results should be identical
    expect(result1.success).toBe(true);
    expect(result2.success).toBe(true);
    expect(result3.success).toBe(true);

    expect(result1.outputs).toEqual(result2.outputs);
    expect(result2.outputs).toEqual(result3.outputs);

    expect(result1.trace).toHaveLength(result2.trace.length);
    expect(result2.trace).toHaveLength(result3.trace.length);

    // Compare each trace step (excluding timestamps which may differ slightly)
    for (let i = 0; i < result1.trace.length; i++) {
      const step1 = { ...result1.trace[i] };
      const step2 = { ...result2.trace[i] };
      const step3 = { ...result3.trace[i] };

      // Remove timestamps for comparison
      delete (step1 as any).timestamp;
      delete (step2 as any).timestamp;
      delete (step3 as any).timestamp;

      expect(step1).toEqual(step2);
      expect(step2).toEqual(step3);
    }
  });

  test('should record complete trace with proper structure', async () => {
    const inputs = { value: { a: 2, b: 1 } };
    const result = await executor.execute(inputs);

    expect(result.trace).toHaveLength(4);

    // Check first step (input node)
    const step0 = result.trace[0];
    expect(step0.step).toBe(0);
    expect(step0.node).toBe('input.v1');
    expect(step0.inputs).toEqual(inputs);
    expect(step0.outputs).toEqual({ a: 2, b: 1 }); // InputNode unwraps the value
    expect(step0.parent_steps).toEqual([]);

    // Check second step (add node)
    const step1 = result.trace[1];
    expect(step1.step).toBe(1);
    expect(step1.node).toBe('add.v1');
    expect(step1.inputs).toEqual({ a: 2, b: 1 });
    expect(step1.outputs).toEqual({ result: 3 });
    expect(step1.parent_steps).toEqual([0]);

    // Check third step (multiply node)
    const step2 = result.trace[2];
    expect(step2.step).toBe(2);
    expect(step2.node).toBe('multiply.v1');
    expect(step2.inputs).toEqual({ a: 2, b: 1, result: 3 }); // All accumulated data
    expect(step2.outputs).toEqual({ result: 2 }); // 2 * 1 (a * b)
    expect(step2.parent_steps).toEqual([1]);

    // Check fourth step (output node)
    const step3 = result.trace[3];
    expect(step3.step).toBe(3);
    expect(step3.node).toBe('output.v1');
    expect(step3.inputs).toEqual({ a: 2, b: 1, result: 2 }); // All accumulated data
    expect(step3.outputs).toEqual({ value: { a: 2, b: 1, result: 2 } });
    expect(step3.parent_steps).toEqual([2]);
  });

  test('should handle graph with single node', async () => {
    const singleNodeGraph: CognitiveGraph = {
      nodes: new Map([['identity', new IdentityNode()]]),
      edges: [],
      entry_points: ['identity'],
      exit_points: ['identity']
    };

    const singleExecutor = new DeterministicExecutor(singleNodeGraph);
    const inputs = { value: 'test' };
    const result = await singleExecutor.execute(inputs);

    expect(result.success).toBe(true);
    expect(result.outputs).toEqual({ value: 'test' });
    expect(result.trace).toHaveLength(1);

    const step = result.trace[0];
    expect(step.step).toBe(0);
    expect(step.node).toBe('identity.v1');
    expect(step.parent_steps).toEqual([]);
  });

  test('should handle graph with parallel branches', async () => {
    // Create a graph with two parallel paths that merge
    const parallelGraph: CognitiveGraph = {
      nodes: new Map([
        ['input', new InputNode('input.v1')],
        ['add1', new ArithmeticNode('add1.v1', 'add')],
        ['add2', new ArithmeticNode('add2.v1', 'add')],
        ['combine', new ArithmeticNode('combine.v1', 'add')], // Combine results from parallel branches
        ['output', new OutputNode('output.v1')]
      ]),
      edges: [
        { from: 'input', to: 'add1' },
        { from: 'input', to: 'add2' },
        { from: 'add1', to: 'combine' },
        { from: 'add2', to: 'combine' },
        { from: 'combine', to: 'output' }
      ],
      entry_points: ['input'],
      exit_points: ['output']
    };

    const parallelExecutor = new DeterministicExecutor(parallelGraph);
    const inputs = { value: { a: 2, b: 1 } };
    const result = await parallelExecutor.execute(inputs);

    expect(result.success).toBe(true);
    expect(result.trace).toHaveLength(5);

    // The combine node should receive inputs from both add nodes
    const combineStep = result.trace.find(step => step.node === 'combine.v1');
    expect(combineStep).toBeDefined();
    expect(combineStep!.inputs).toEqual({
      a: 2,
      b: 1,
      result: 3 // From add1 (2+1) and add2 (2+1), but result gets overwritten
    });
    expect(combineStep!.outputs).toEqual({ result: 3 }); // 2 + 1 (a + b from accumulated inputs)
  });

  test('should detect and reject cyclic graphs', async () => {
    const cyclicGraph: CognitiveGraph = {
      nodes: new Map([
        ['node1', new IdentityNode('node1.v1')],
        ['node2', new IdentityNode('node2.v1')]
      ]),
      edges: [
        { from: 'node1', to: 'node2' },
        { from: 'node2', to: 'node1' } // Creates cycle
      ],
      entry_points: ['node1'],
      exit_points: ['node2']
    };

    const cyclicExecutor = new DeterministicExecutor(cyclicGraph);
    const result = await cyclicExecutor.execute({ value: 'test' });

    expect(result.success).toBe(false);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].type).toBe('graph_cycle');
    expect(result.trace).toEqual([]);
  });

  test('should handle node execution errors gracefully', async () => {
    // Create a node that throws an error
    const failingNode = new IdentityNode('failing.v1');
    // Override the transform method to throw an error
    failingNode.transform = async (_inputs: Record<string, any>) => {
      throw new Error('Simulated node failure');
    };

    const failingGraph: CognitiveGraph = {
      nodes: new Map([['failing', failingNode]]),
      edges: [],
      entry_points: ['failing'],
      exit_points: ['failing']
    };

    const failingExecutor = new DeterministicExecutor(failingGraph);
    const result = await failingExecutor.execute({ value: 'test' });

    expect(result.success).toBe(false);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].type).toBe('node_failure');
    expect(result.errors[0].message).toContain('Simulated node failure');
  });

  test('should replay trace correctly', async () => {
    // First execute to get a trace
    const inputs = { value: { a: 3, b: 2 } };
    const executeResult = await executor.execute(inputs);
    expect(executeResult.success).toBe(true);

    // Now replay the trace
    const replayResult = await executor.replay(executeResult.trace);

    // Replay should validate the trace structure
    expect(replayResult.success).toBe(true);
    expect(replayResult.errors).toEqual([]);
    expect(replayResult.trace).toEqual(executeResult.trace);

    // For Phase I, replay just validates - doesn't re-execute
    expect(replayResult.outputs).toEqual(executeResult.trace[executeResult.trace.length - 1].outputs);
  });

  test('should reject invalid trace during replay', async () => {
    // Create an invalid trace with non-sequential steps
    const invalidTrace = [
      {
        step: 0,
        node: 'test.v1',
        inputs: {},
        outputs: {},
        assumptions: [],
        confidence: 1.0,
        timestamp: new Date().toISOString(),
        parent_steps: []
      },
      {
        step: 2, // Missing step 1
        node: 'test.v1',
        inputs: {},
        outputs: {},
        assumptions: [],
        confidence: 1.0,
        timestamp: new Date().toISOString(),
        parent_steps: []
      }
    ];

    const replayResult = await executor.replay(invalidTrace);

    expect(replayResult.success).toBe(false);
    expect(replayResult.errors.length).toBeGreaterThan(0);
    expect(replayResult.errors[0].message).toContain('sequentially numbered');
  });

  test('should handle empty graph', async () => {
    const emptyGraph: CognitiveGraph = {
      nodes: new Map(),
      edges: [],
      entry_points: [],
      exit_points: []
    };

    const emptyExecutor = new DeterministicExecutor(emptyGraph);
    const result = await emptyExecutor.execute({});

    expect(result.success).toBe(true);
    expect(result.outputs).toEqual({});
    expect(result.trace).toEqual([]);
  });
});