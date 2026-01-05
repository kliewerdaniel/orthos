import { TraceRecorder } from '../src/trace/recorder.js';
import { CognitiveTraceObject } from '../src/types/index.js';
import { promises as fs } from 'fs';
import path from 'path';
import os from 'os';

describe('TraceRecorder', () => {
  let recorder: TraceRecorder;
  let tempDir: string;

  beforeEach(() => {
    recorder = new TraceRecorder();
    tempDir = path.join(os.tmpdir(), 'orthos-test-' + Date.now());
  });

  afterEach(async () => {
    try {
      await fs.rm(tempDir, { recursive: true, force: true });
    } catch (error) {
      // Ignore cleanup errors
    }
  });

  const createMockTraceStep = (step: number, node: string = 'test.v1'): CognitiveTraceObject => ({
    step,
    node,
    inputs: { value: step },
    outputs: { result: step * 2 },
    assumptions: [`Step ${step} executed`],
    confidence: 0.9,
    timestamp: new Date().toISOString(),
    parent_steps: step > 0 ? [step - 1] : []
  });

  test('should start with empty trace', () => {
    expect(recorder.get_trace()).toEqual([]);
    expect(recorder.length).toBe(0);
  });

  test('should record trace steps', () => {
    const step1 = createMockTraceStep(0);
    const step2 = createMockTraceStep(1);

    recorder.record(step1);
    expect(recorder.length).toBe(1);
    expect(recorder.get_trace()).toEqual([step1]);

    recorder.record(step2);
    expect(recorder.length).toBe(2);
    expect(recorder.get_trace()).toEqual([step1, step2]);
  });

  test('should clear trace', () => {
    recorder.record(createMockTraceStep(0));
    recorder.record(createMockTraceStep(1));
    expect(recorder.length).toBe(2);

    recorder.clear();
    expect(recorder.length).toBe(0);
    expect(recorder.get_trace()).toEqual([]);
  });

  test('should get specific step by index', () => {
    const step1 = createMockTraceStep(0);
    const step2 = createMockTraceStep(1);

    recorder.record(step1);
    recorder.record(step2);

    expect(recorder.get_step(0)).toEqual(step1);
    expect(recorder.get_step(1)).toEqual(step2);
    expect(recorder.get_step(2)).toBeUndefined();
  });

  test('should find steps by node ID', () => {
    const step1 = createMockTraceStep(0, 'node1.v1');
    const step2 = createMockTraceStep(1, 'node2.v1');
    const step3 = createMockTraceStep(2, 'node1.v1');

    recorder.record(step1);
    recorder.record(step2);
    recorder.record(step3);

    const node1Steps = recorder.find_steps_by_node('node1.v1');
    expect(node1Steps).toEqual([step1, step3]);

    const node2Steps = recorder.find_steps_by_node('node2.v1');
    expect(node2Steps).toEqual([step2]);

    const nonexistentSteps = recorder.find_steps_by_node('nonexistent.v1');
    expect(nonexistentSteps).toEqual([]);
  });

  test('should get last step', () => {
    expect(recorder.get_last_step()).toBeUndefined();

    const step1 = createMockTraceStep(0);
    recorder.record(step1);
    expect(recorder.get_last_step()).toEqual(step1);

    const step2 = createMockTraceStep(1);
    recorder.record(step2);
    expect(recorder.get_last_step()).toEqual(step2);
  });

  test('should validate empty trace', () => {
    const validation = recorder.validate_trace();
    expect(validation.valid).toBe(true);
    expect(validation.errors).toEqual([]);
  });

  test('should validate valid trace', () => {
    const step1 = createMockTraceStep(0);
    const step2 = createMockTraceStep(1);
    const step3 = createMockTraceStep(2);

    recorder.record(step1);
    recorder.record(step2);
    recorder.record(step3);

    const validation = recorder.validate_trace();
    expect(validation.valid).toBe(true);
    expect(validation.errors).toEqual([]);
  });

  test('should detect invalid step numbering', () => {
    const step1 = createMockTraceStep(0);
    const step3 = createMockTraceStep(2); // Missing step 1

    recorder.record(step1);
    recorder.record(step3);

    const validation = recorder.validate_trace();
    expect(validation.valid).toBe(false);
    expect(validation.errors).toContain('Trace steps are not sequentially numbered');
  });

  test('should detect invalid parent step references', () => {
    const step1: CognitiveTraceObject = {
      ...createMockTraceStep(1),
      parent_steps: [5] // References non-existent step 5
    };

    recorder.record(step1);

    const validation = recorder.validate_trace();
    expect(validation.valid).toBe(false);
    expect(validation.errors.some(error => error.includes('non-existent parent step'))).toBe(true);
  });

  test('should detect circular parent references', () => {
    const step1: CognitiveTraceObject = {
      ...createMockTraceStep(1),
      parent_steps: [2] // References future step
    };

    recorder.record(step1);

    const validation = recorder.validate_trace();
    expect(validation.valid).toBe(false);
    expect(validation.errors.some(error => error.includes('invalid parent step'))).toBe(true);
  });

  test('should save and load trace from file', async () => {
    const traceFile = path.join(tempDir, 'test-trace.json');

    const step1 = createMockTraceStep(0);
    const step2 = createMockTraceStep(1);

    recorder.record(step1);
    recorder.record(step2);

    await recorder.save_to_file(traceFile);

    const newRecorder = new TraceRecorder();
    const loadedTrace = await newRecorder.load_from_file(traceFile);

    expect(loadedTrace).toEqual([step1, step2]);
    expect(newRecorder.get_trace()).toEqual([step1, step2]);
  });

  test('should handle file operations in non-existent directories', async () => {
    const nestedPath = path.join(tempDir, 'nested', 'deep', 'trace.json');

    const step = createMockTraceStep(0);
    recorder.record(step);

    await recorder.save_to_file(nestedPath);

    const newRecorder = new TraceRecorder();
    const loadedTrace = await newRecorder.load_from_file(nestedPath);

    expect(loadedTrace).toEqual([step]);
  });
});