import { IdentityNode, ArithmeticNode, ConstantMultiplierNode } from '../src/nodes/base.js';

describe('IdentityNode', () => {
  let node: IdentityNode;

  beforeEach(() => {
    node = new IdentityNode();
  });

  test('should pass inputs through unchanged', async () => {
    const inputs = { value: 'test' };
    const result = await node.transform(inputs);

    expect(result.outputs).toEqual({ value: 'test' });
    expect(result.confidence).toBe(1.0);
    expect(result.assumptions).toEqual([]);
  });

  test('should handle different input types', async () => {
    const testCases = [
      { value: 42 },
      { value: { nested: 'object' } },
      { value: [1, 2, 3] },
      { value: null },
      { value: undefined }
    ];

    for (const inputs of testCases) {
      const result = await node.transform(inputs);
      expect(result.outputs).toEqual(inputs);
      expect(result.confidence).toBe(1.0);
    }
  });

  test('should have correct node properties', () => {
    expect(node.id).toBe('identity.v1');
    expect(node.version).toBe('1.0.0');
    expect(node.input_schema).toBeDefined();
    expect(node.output_schema).toBeDefined();
  });
});

describe('ArithmeticNode', () => {
  describe('addition operation', () => {
    let node: ArithmeticNode;

    beforeEach(() => {
      node = new ArithmeticNode('add.v1', 'add');
    });

    test('should add two numbers correctly', async () => {
      const inputs = { a: 5, b: 3 };
      const result = await node.transform(inputs);

      expect(result.outputs).toEqual({ result: 8 });
      expect(result.confidence).toBe(1.0);
      expect(result.assumptions).toContain('Arithmetic operation: 5 + 3 = 8');
    });

    test('should handle negative numbers', async () => {
      const inputs = { a: -5, b: 10 };
      const result = await node.transform(inputs);

      expect(result.outputs).toEqual({ result: 5 });
      expect(result.assumptions).toContain('Arithmetic operation: -5 + 10 = 5');
    });

    test('should handle floating point numbers', async () => {
      const inputs = { a: 3.5, b: 2.1 };
      const result = await node.transform(inputs);

      expect(result.outputs).toEqual({ result: 5.6 });
    });
  });

  describe('multiplication operation', () => {
    let node: ArithmeticNode;

    beforeEach(() => {
      node = new ArithmeticNode('multiply.v1', 'multiply');
    });

    test('should multiply two numbers correctly', async () => {
      const inputs = { a: 4, b: 3 };
      const result = await node.transform(inputs);

      expect(result.outputs).toEqual({ result: 12 });
      expect(result.confidence).toBe(1.0);
      expect(result.assumptions).toContain('Arithmetic operation: 4 * 3 = 12');
    });

    test('should handle multiplication by zero', async () => {
      const inputs = { a: 5, b: 0 };
      const result = await node.transform(inputs);

      expect(result.outputs).toEqual({ result: 0 });
    });

    test('should handle negative multiplication', async () => {
      const inputs = { a: -3, b: 4 };
      const result = await node.transform(inputs);

      expect(result.outputs).toEqual({ result: -12 });
    });
  });

  test('should have correct node properties', () => {
    const node = new ArithmeticNode();
    expect(node.id).toBe('arithmetic.v1');
    expect(node.version).toBe('1.0.0');
    expect(node.input_schema).toBeDefined();
    expect(node.output_schema).toBeDefined();
  });
});

describe('ConstantMultiplierNode', () => {
  test('should multiply result by default multiplier (2)', async () => {
    const node = new ConstantMultiplierNode();
    const inputs = { result: 5 };
    const result = await node.transform(inputs);

    expect(result.outputs).toEqual({ result: 10 });
    expect(result.confidence).toBe(1.0);
    expect(result.assumptions).toContain('Multiplied 5 by 2 = 10');
  });

  test('should multiply result by custom multiplier', async () => {
    const node = new ConstantMultiplierNode('custom_multiplier.v1', 3);
    const inputs = { result: 4 };
    const result = await node.transform(inputs);

    expect(result.outputs).toEqual({ result: 12 });
    expect(result.assumptions).toContain('Multiplied 4 by 3 = 12');
  });

  test('should handle floating point multiplication', async () => {
    const node = new ConstantMultiplierNode('float_multiplier.v1', 1.5);
    const inputs = { result: 6 };
    const result = await node.transform(inputs);

    expect(result.outputs).toEqual({ result: 9 });
    expect(result.assumptions).toContain('Multiplied 6 by 1.5 = 9');
  });

  test('should handle multiplication by zero', async () => {
    const node = new ConstantMultiplierNode('zero_multiplier.v1', 0);
    const inputs = { result: 100 };
    const result = await node.transform(inputs);

    expect(result.outputs).toEqual({ result: 0 });
    expect(result.assumptions).toContain('Multiplied 100 by 0 = 0');
  });

  test('should handle negative results', async () => {
    const node = new ConstantMultiplierNode('negative_multiplier.v1', -2);
    const inputs = { result: 5 };
    const result = await node.transform(inputs);

    expect(result.outputs).toEqual({ result: -10 });
    expect(result.assumptions).toContain('Multiplied 5 by -2 = -10');
  });

  test('should have correct node properties', () => {
    const node = new ConstantMultiplierNode();
    expect(node.id).toBe('constant_multiplier.v1');
    expect(node.version).toBe('1.0.0');
    expect(node.input_schema).toBeDefined();
    expect(node.output_schema).toBeDefined();
  });
});