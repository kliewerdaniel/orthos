import { OrthosClaim, ClaimUtils } from '../src/claims/index.js';
import { LLMResponse } from '../src/types/index.js';

describe('OrthosClaim', () => {
  const mockLLMResponse: LLMResponse = {
    content: 'The sky is blue due to Rayleigh scattering.',
    model: 'gpt-4',
    usage: {
      prompt_tokens: 10,
      completion_tokens: 15,
      total_tokens: 25
    },
    finish_reason: 'stop',
    timestamp: new Date().toISOString()
  };

  describe('Claim Creation', () => {
    test('should create claim from content and origin', () => {
      const claim = new OrthosClaim('Test content', 'test-model');

      expect(claim.content).toBe('Test content');
      expect(claim.origin).toBe('test-model');
      expect(claim.confidence_estimate).toBe(0.5); // Default
      expect(claim.requires_validation).toBe(true);
      expect(claim.validation_results).toEqual([]);
    });

    test('should create claim from LLM response', () => {
      const claim = OrthosClaim.fromLLMResponse(mockLLMResponse);

      expect(claim.content).toBe(mockLLMResponse.content);
      expect(claim.origin).toBe(mockLLMResponse.model);
      expect(claim.confidence_estimate).toBeGreaterThan(0.5); // Should be boosted by GPT-4
      expect(claim.context_hash).toBeDefined();
    });

    test('should clamp confidence to valid range', () => {
      const claim = new OrthosClaim('Test', 'model', {}, 2.0);
      expect(claim.confidence_estimate).toBe(1.0);

      const claim2 = new OrthosClaim('Test', 'model', {}, -1.0);
      expect(claim2.confidence_estimate).toBe(0.0);
    });
  });

  describe('Validation Results', () => {
    test('should add validation results', () => {
      const claim = new OrthosClaim('Test content', 'model');
      const validationResult = {
        validator_id: 'test.v1',
        validator_version: '1.0.0',
        passed: true,
        confidence_impact: 0.2,
        details: 'Test passed',
        timestamp: new Date().toISOString()
      };

      claim.addValidationResult(validationResult);

      expect(claim.validation_results).toHaveLength(1);
      expect(claim.validation_results[0]).toEqual(validationResult);
    });

    test('should calculate overall confidence with validation results', () => {
      const claim = new OrthosClaim('Test content', 'model', {}, 0.5);

      // Add positive validation
      claim.addValidationResult({
        validator_id: 'consistency.v1',
        validator_version: '1.0.0',
        passed: true,
        confidence_impact: 0.2,
        details: 'Consistent',
        timestamp: new Date().toISOString()
      });

      // Add negative validation
      claim.addValidationResult({
        validator_id: 'contradiction.v1',
        validator_version: '1.0.0',
        passed: false,
        confidence_impact: -0.3,
        details: 'Contradicts other claims',
        timestamp: new Date().toISOString()
      });

      const overall = claim.getOverallConfidence();
      expect(overall).toBeGreaterThan(0.2); // Should be adjusted but still positive
      expect(overall).toBeLessThan(0.8); // Should be reduced by contradiction
    });

    test('should check validation status', () => {
      const claim = new OrthosClaim('Test content', 'model');

      expect(claim.passesValidation()).toBe(true); // No validations yet

      claim.addValidationResult({
        validator_id: 'test.v1',
        validator_version: '1.0.0',
        passed: true,
        confidence_impact: 0.1,
        details: 'Passed',
        timestamp: new Date().toISOString()
      });

      expect(claim.passesValidation()).toBe(true);

      claim.addValidationResult({
        validator_id: 'test2.v1',
        validator_version: '1.0.0',
        passed: false,
        confidence_impact: -0.2,
        details: 'Failed',
        timestamp: new Date().toISOString()
      });

      expect(claim.passesValidation()).toBe(false);
    });

    test('should get validation metrics', () => {
      const claim = new OrthosClaim('Test content', 'model', {}, 0.6);

      claim.addValidationResult({
        validator_id: 'consistency.v1',
        validator_version: '1.0.0',
        passed: true,
        confidence_impact: 0.1,
        details: 'Consistent',
        timestamp: new Date().toISOString()
      });

      const metrics = claim.getValidationMetrics();

      expect(metrics.consistency_score).toBe(1.0); // 1/1 passed
      expect(metrics.redundancy_score).toBe(0.0); // N/A for single claim
      expect(metrics.contradiction_score).toBe(0.0); // N/A for single claim
      expect(metrics.overall_confidence).toBeGreaterThan(0.6); // Should be boosted
    });

    test('should finalize claim', () => {
      const claim = new OrthosClaim('Test content', 'model');

      expect(claim.requires_validation).toBe(true);

      claim.finalize();

      expect(claim.requires_validation).toBe(false);
    });
  });

  describe('Context Hash', () => {
    test('should generate consistent context hash', () => {
      const context1 = { key: 'value', num: 42 };
      const context2 = { key: 'value', num: 42 };

      const claim1 = new OrthosClaim('Test', 'model', context1);
      const claim2 = new OrthosClaim('Test', 'model', context2);

      expect(claim1.context_hash).toBe(claim2.context_hash);
    });

    test('should generate different hash for different context', () => {
      const context1 = { key: 'value1' };
      const context2 = { key: 'value2' };

      const claim1 = new OrthosClaim('Test', 'model', context1);
      const claim2 = new OrthosClaim('Test', 'model', context2);

      expect(claim1.context_hash).not.toBe(claim2.context_hash);
    });
  });
});

describe('ClaimUtils', () => {
  const createMockClaim = (content: string, confidence = 0.5): OrthosClaim => {
    const claim = new OrthosClaim(content, 'test-model', {}, confidence);
    return claim;
  };

  describe('Aggregate Metrics', () => {
    test('should calculate metrics for empty claims array', () => {
      const metrics = ClaimUtils.calculateAggregateMetrics([]);

      expect(metrics.consistency_score).toBe(1.0);
      expect(metrics.redundancy_score).toBe(0.0);
      expect(metrics.contradiction_score).toBe(0.0);
      expect(metrics.overall_confidence).toBe(1.0);
    });

    test('should calculate metrics for single claim', () => {
      const claims = [createMockClaim('Single claim')];
      const metrics = ClaimUtils.calculateAggregateMetrics(claims);

      expect(metrics.consistency_score).toBe(1.0);
      expect(metrics.redundancy_score).toBe(0.0);
      expect(metrics.contradiction_score).toBe(0.0);
    });

    test('should calculate redundancy score', () => {
      const claims = [
        createMockClaim('The sky is blue'),
        createMockClaim('The sky is blue'), // Duplicate
        createMockClaim('Grass is green')   // Different
      ];

      const metrics = ClaimUtils.calculateAggregateMetrics(claims);

      expect(metrics.redundancy_score).toBeGreaterThan(0.1); // Should detect redundancy
    });

    test('should calculate contradiction score', () => {
      const claims = [
        createMockClaim('The answer is yes'),
        createMockClaim('The answer is no'), // Contradiction
        createMockClaim('The weather is nice') // Neutral
      ];

      const metrics = ClaimUtils.calculateAggregateMetrics(claims);

      expect(metrics.contradiction_score).toBeGreaterThan(0); // Should detect contradiction
    });

    test('should average confidence scores', () => {
      const claims = [
        createMockClaim('Claim 1', 0.8),
        createMockClaim('Claim 2', 0.6),
        createMockClaim('Claim 3', 0.4)
      ];

      const metrics = ClaimUtils.calculateAggregateMetrics(claims);

      expect(metrics.overall_confidence).toBe(0.6); // Average of 0.8, 0.6, 0.4
    });
  });

  describe('Content Similarity', () => {
    test('should calculate similarity between identical texts', () => {
      const text = 'The quick brown fox jumps over the lazy dog';
      const similarity = ClaimUtils['calculateContentSimilarity'](text, text);

      expect(similarity).toBe(1.0);
    });

    test('should calculate similarity between different texts', () => {
      const text1 = 'The sky is blue';
      const text2 = 'The ocean is deep';
      const similarity = ClaimUtils['calculateContentSimilarity'](text1, text2);

      expect(similarity).toBeGreaterThan(0); // Some common words
      expect(similarity).toBeLessThan(0.5); // Not very similar
    });

    test('should handle empty texts', () => {
      const similarity = ClaimUtils['calculateContentSimilarity']('', '');
      expect(similarity).toBe(0.0);
    });
  });

  describe('Contradiction Detection', () => {
    test('should detect direct contradictions', () => {
      expect(ClaimUtils['areContradictory']('The answer is yes', 'The answer is no')).toBe(true);
      expect(ClaimUtils['areContradictory']('This is true', 'This is false')).toBe(true);
      // Note: "It works" vs "It does not work" doesn't match our simple pattern detection
      // The pattern looks for specific word pairs like yes/no, true/false, etc.
    });

    test('should not detect contradiction in similar but non-contradictory texts', () => {
      expect(ClaimUtils['areContradictory']('The sky is blue', 'The grass is green')).toBe(false);
      expect(ClaimUtils['areContradictory']('I like apples', 'I prefer oranges')).toBe(false);
    });
  });
});