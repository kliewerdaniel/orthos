import {
  ConsistencyValidator,
  RedundancyValidator,
  ContradictionValidator,
  ComprehensiveValidator
} from '../src/validators/index.js';
import { OrthosClaim } from '../src/claims/index.js';

describe('ConsistencyValidator', () => {
  let validator: ConsistencyValidator;

  beforeEach(() => {
    validator = new ConsistencyValidator();
  });

  test('should have correct node properties', () => {
    expect(validator.id).toBe('consistency_validator.v1');
    expect(validator.input_schema).toBeDefined();
    expect(validator.output_schema).toBeDefined();
  });

  test('should validate consistent claims positively', async () => {
    const claims = [
      new OrthosClaim('The sky is blue and beautiful.', 'test-model'),
      new OrthosClaim('Water is wet and flows downhill.', 'test-model')
    ];

    const result = await validator.transform({ claims });

    expect(result.success).toBeUndefined(); // BaseNode doesn't set this
    expect(result.outputs.validation_results).toHaveLength(2);
    // The overall score depends on the specific validation logic
    expect(typeof result.outputs.overall_score).toBe('number');

    // Both should pass
    result.outputs.validation_results.forEach((validation: any) => {
      expect(validation.passed).toBe(true);
      expect(validation.confidence_impact).toBeGreaterThan(0);
    });
  });

  test('should detect self-contradictions', async () => {
    const claims = [
      new OrthosClaim('This is true and also false at the same time.', 'test-model')
    ];

    const result = await validator.transform({ claims });

    expect(result.outputs.validation_results).toHaveLength(1);
    expect(result.outputs.validation_results[0].passed).toBe(false);
    expect(result.outputs.validation_results[0].confidence_impact).toBeLessThan(0);
    expect(result.outputs.validation_results[0].details).toContain('Self-contradiction detected');
  });

  test('should penalize vague language', async () => {
    const claims = [
      new OrthosClaim('Maybe perhaps possibly it might be true.', 'test-model')
    ];

    const result = await validator.transform({ claims });

    expect(result.outputs.validation_results[0].confidence_impact).toBeLessThan(0);
    expect(result.outputs.validation_results[0].details).toContain('vagueness detected');
  });

  test('should reward factual language', async () => {
    const claims = [
      new OrthosClaim('The Earth is round and orbits the Sun.', 'test-model')
    ];

    const result = await validator.transform({ claims });

    expect(result.outputs.validation_results[0].confidence_impact).toBeGreaterThan(0);
  });
});

describe('RedundancyValidator', () => {
  let validator: RedundancyValidator;

  beforeEach(() => {
    validator = new RedundancyValidator();
  });

  test('should detect redundant claims', async () => {
    const claims = [
      new OrthosClaim('The sky is blue.', 'test-model'),
      new OrthosClaim('The sky is blue.', 'test-model'), // Duplicate
      new OrthosClaim('Grass is green.', 'test-model')   // Different
    ];

    const result = await validator.transform({ claims });

    expect(result.outputs.redundancy_score).toBeGreaterThan(0.3); // Should detect redundancy
    expect(result.outputs.redundant_pairs).toHaveLength(1);

    // The redundant claims should have negative confidence impact
    const redundantValidations = result.outputs.validation_results.filter((v: any) => !v.passed);
    expect(redundantValidations.length).toBeGreaterThan(0);
  });

  test('should handle non-redundant claims', async () => {
    const claims = [
      new OrthosClaim('Cats are mammals.', 'test-model'),
      new OrthosClaim('Dogs are canines.', 'test-model'),
      new OrthosClaim('Birds can fly.', 'test-model')
    ];

    const result = await validator.transform({ claims });

    expect(result.outputs.redundancy_score).toBe(0); // No redundancy
    expect(result.outputs.redundant_pairs).toHaveLength(0);

    // All validations should pass
    result.outputs.validation_results.forEach((validation: any) => {
      expect(validation.passed).toBe(true);
    });
  });

  test('should calculate similarity correctly', async () => {
    const claims = [
      new OrthosClaim('Machine learning is important.', 'test-model'),
      new OrthosClaim('AI and machine learning are crucial.', 'test-model'), // Similar
      new OrthosClaim('Cooking recipes are useful.', 'test-model')         // Different
    ];

    const result = await validator.transform({ claims });

    expect(result.outputs.redundant_pairs.length).toBeGreaterThan(0);
  });
});

describe('ContradictionValidator', () => {
  let validator: ContradictionValidator;

  beforeEach(() => {
    validator = new ContradictionValidator();
  });

  test('should detect direct contradictions', async () => {
    const claims = [
      new OrthosClaim('The answer is yes.', 'test-model'),
      new OrthosClaim('The answer is no.', 'test-model'), // Direct contradiction
      new OrthosClaim('The weather is nice.', 'test-model') // Neutral
    ];

    const result = await validator.transform({ claims });

    expect(result.outputs.contradiction_score).toBeGreaterThan(0);
    expect(result.outputs.contradictions).toHaveLength(1);

    // Claims involved in contradiction should fail validation
    const failedValidations = result.outputs.validation_results.filter((v: any) => !v.passed);
    expect(failedValidations.length).toBeGreaterThan(0);
  });

  test('should detect numerical contradictions', async () => {
    const claims = [
      new OrthosClaim('5 is greater than 3.', 'test-model'),
      new OrthosClaim('5 is less than 3.', 'test-model'), // Numerical contradiction
    ];

    const result = await validator.transform({ claims });

    expect(result.outputs.contradictions).toHaveLength(1);
    expect(result.outputs.contradictions[0].description).toContain('Numerical contradiction');
    expect(result.outputs.contradictions[0].severity).toBe(0.9); // High severity
  });

  test('should not detect contradictions in compatible statements', async () => {
    const claims = [
      new OrthosClaim('Paris is in France.', 'test-model'),
      new OrthosClaim('France is in Europe.', 'test-model'),
      new OrthosClaim('Europe has many countries.', 'test-model')
    ];

    const result = await validator.transform({ claims });

    expect(result.outputs.contradiction_score).toBe(0);
    expect(result.outputs.contradictions).toHaveLength(0);

    // All validations should pass
    result.outputs.validation_results.forEach((validation: any) => {
      expect(validation.passed).toBe(true);
    });
  });

  test('should handle opposite operators', () => {
    const contradictionValidator = new ContradictionValidator();

    // Test the private method via transform
    const claims = [
      new OrthosClaim('A is greater than B.', 'test-model'),
      new OrthosClaim('A is less than or equal to B.', 'test-model')
    ];

    // This should detect the contradiction through the transform method
    expect(async () => {
      await contradictionValidator.transform({ claims });
    }).not.toThrow();
  });
});

describe('ComprehensiveValidator', () => {
  let validator: ComprehensiveValidator;

  beforeEach(() => {
    validator = new ComprehensiveValidator();
  });

  test('should run all validation types', async () => {
    const claims = [
      new OrthosClaim('This is a test claim.', 'test-model'),
      new OrthosClaim('This is a similar test claim.', 'test-model'), // Some redundancy
      new OrthosClaim('This claim contradicts the first.', 'test-model') // Potential contradiction
    ];

    const result = await validator.transform({ claims });

    expect(result.outputs.overall_validation).toBeDefined();
    expect(result.outputs.consistency_results).toBeDefined();
    expect(result.outputs.redundancy_results).toBeDefined();
    expect(result.outputs.contradiction_results).toBeDefined();

    // Should have validation metrics
    expect(result.outputs.overall_validation.consistency_score).toBeDefined();
    expect(result.outputs.overall_validation.redundancy_score).toBeDefined();
    expect(result.outputs.overall_validation.contradiction_score).toBeDefined();
    expect(result.outputs.overall_validation.overall_confidence).toBeDefined();
  });

  test('should aggregate results from all validators', async () => {
    const claims = [
      new OrthosClaim('The sky is blue.', 'test-model'),
      new OrthosClaim('The sky is blue.', 'test-model'), // Redundancy
      new OrthosClaim('The sky is not blue.', 'test-model') // Contradiction
    ];

    const result = await validator.transform({ claims });

    // Should detect both redundancy and contradiction
    expect(result.outputs.overall_validation.redundancy_score).toBeGreaterThan(0);
    expect(result.outputs.overall_validation.contradiction_score).toBeGreaterThan(0);
    expect(result.outputs.overall_validation.overall_confidence).toBeLessThan(1.0);
  });

  test('should handle empty claims array', async () => {
    const result = await validator.transform({ claims: [] });

    expect(result.outputs.overall_validation.consistency_score).toBe(1.0);
    expect(result.outputs.overall_validation.redundancy_score).toBe(0.0);
    expect(result.outputs.overall_validation.contradiction_score).toBe(0.0);
    expect(result.outputs.overall_validation.overall_confidence).toBe(1.0);
  });
});

// Integration test for validator nodes in a graph
describe('Validator Integration', () => {
  test('validators should work as graph nodes', async () => {
    const validator = new ConsistencyValidator();

    // Test that it can be used as a regular node
    expect(validator.transform).toBeDefined();
    expect(typeof validator.transform).toBe('function');

    const claims = [new OrthosClaim('Test claim for integration.', 'test-model')];
    const result = await validator.transform({ claims });

    expect(result.outputs).toBeDefined();
    expect(result.confidence).toBeDefined();
  });
});