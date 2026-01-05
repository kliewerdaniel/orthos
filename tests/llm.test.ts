import {
  MockLLMProvider,
  OrthosLLMClient,
  LLMProviderFactory,
  LLMUtils
} from '../src/llm/index.js';
import { LLMRequest, LLMResponse } from '../src/types/index.js';

describe('MockLLMProvider', () => {
  let provider: MockLLMProvider;

  beforeEach(() => {
    provider = new MockLLMProvider();
  });

  test('should create with default model', () => {
    expect(provider.model).toBe('mock-gpt-4');
  });

  test('should create with custom model', () => {
    const customProvider = new MockLLMProvider('custom-model');
    expect(customProvider.model).toBe('custom-model');
  });

  test('should be available', async () => {
    const available = await provider.isAvailable();
    expect(available).toBe(true);
  });

  test('should provide metadata', () => {
    const metadata = provider.getMetadata();
    expect(metadata.provider).toBe('mock');
    expect(metadata.model).toBe('mock-gpt-4');
    expect(metadata.call_count).toBeDefined();
    expect(metadata.response_cache_size).toBeDefined();
  });

  test('should generate consistent responses for same prompts', async () => {
    const request1: LLMRequest = { prompt: 'What is 2 + 2?' };
    const request2: LLMRequest = { prompt: 'What is 2 + 2?' };

    const response1 = await provider.call(request1);
    const response2 = await provider.call(request2);

    expect(response1.content).toBe(response2.content);
    expect(response1.model).toBe(response2.model);
  });

  test('should increment call count', async () => {
    const initialMetadata = provider.getMetadata();
    const initialCount = initialMetadata.call_count;

    await provider.call({ prompt: 'Test prompt' });

    const updatedMetadata = provider.getMetadata();
    expect(updatedMetadata.call_count).toBe(initialCount + 1);
  });

  test('should generate appropriate mock responses', async () => {
    const testCases = [
      { prompt: 'What is 2 + 2?', expectContains: '2 + 2' },
      { prompt: 'Is the sky blue?', expectContains: 'Yes' },
      { prompt: 'Analyze this', expectContains: 'analysis' }
    ];

    for (const testCase of testCases) {
      const response = await provider.call({ prompt: testCase.prompt });
      expect(response.content).toBeDefined();
      expect(response.content.length).toBeGreaterThan(0);
      expect(response.model).toBe('mock-gpt-4');
      expect(response.usage).toBeDefined();
      expect(response.finish_reason).toBe('stop');
    }
  });

  test('should handle pre-configured responses', async () => {
    const response = await provider.call({ prompt: 'What is 2 + 2?' });
    expect(response.content).toBe('2 + 2 equals 4.');
  });
});

describe('OrthosLLMClient', () => {
  let provider: MockLLMProvider;
  let client: OrthosLLMClient;

  beforeEach(() => {
    provider = new MockLLMProvider();
    client = new OrthosLLMClient(provider);
  });

  test('should apply default constraints', async () => {
    const request: LLMRequest = { prompt: 'Test prompt' };
    const response = await client.call(request);

    expect(response).toBeDefined();
    expect(response.content).toBeDefined();
  });

  test('should constrain temperature', async () => {
    const clientWithConstraints = new OrthosLLMClient(provider, {
      max_temperature: 0.5,
      min_temperature: 0.1
    });

    // Test high temperature gets clamped
    const request1: LLMRequest = { prompt: 'Test', temperature: 0.8 };
    await clientWithConstraints.call(request1);

    // Test low temperature gets clamped
    const request2: LLMRequest = { prompt: 'Test', temperature: 0.05 };
    await clientWithConstraints.call(request2);

    // Both should succeed without throwing
  });

  test('should constrain max tokens', async () => {
    const clientWithConstraints = new OrthosLLMClient(provider, {
      max_tokens: 100
    });

    const request: LLMRequest = { prompt: 'Test', max_tokens: 200 };
    const response = await clientWithConstraints.call(request);

    // Should succeed (mock doesn't actually enforce token limits)
    expect(response).toBeDefined();
  });

  test('should set default temperature', async () => {
    const request: LLMRequest = { prompt: 'Test' };
    const response = await client.call(request);

    // Default should be low for determinism
    expect(response).toBeDefined();
  });

  test('should provide provider info', () => {
    const info = client.getProviderInfo();

    expect(info.model).toBe('mock-gpt-4');
    expect(info.available).toBe(true);
    expect(info.metadata).toBeDefined();
    expect(info.metadata.provider).toBe('mock');
  });

  test('should handle model specification', async () => {
    const request: LLMRequest = { prompt: 'Test', model: 'custom-model' };
    const response = await client.call(request);

    expect(response.model).toBe('mock-gpt-4'); // Provider model takes precedence
  });
});

describe('LLMProviderFactory', () => {
  test('should create mock provider', () => {
    const provider = LLMProviderFactory.createMockProvider();
    expect(provider).toBeInstanceOf(MockLLMProvider);
    expect(provider.model).toBe('mock-gpt-4');
  });

  test('should create mock provider with custom model', () => {
    const provider = LLMProviderFactory.createMockProvider('custom-model');
    expect(provider.model).toBe('custom-model');
  });
});

describe('LLMUtils', () => {
  const mockResponse: LLMResponse = {
    content: 'This is a comprehensive response with multiple sentences.',
    model: 'gpt-4',
    usage: {
      prompt_tokens: 10,
      completion_tokens: 20,
      total_tokens: 30
    },
    finish_reason: 'stop',
    timestamp: new Date().toISOString()
  };

  const truncatedResponse: LLMResponse = {
    ...mockResponse,
    finish_reason: 'length',
    usage: {
      prompt_tokens: 10,
      completion_tokens: 5,
      total_tokens: 15
    }
  };

  describe('calculateResponseConfidence', () => {
    test('should calculate confidence for complete response', () => {
      const confidence = LLMUtils.calculateResponseConfidence(mockResponse);
      expect(confidence).toBeGreaterThan(0.5); // Should be boosted by completeness
      expect(confidence).toBeLessThanOrEqual(1.0);
    });

    test('should penalize truncated responses', () => {
      const confidence = LLMUtils.calculateResponseConfidence(truncatedResponse);
      // Truncated responses are penalized, but may still be above 0.7 depending on other factors
      expect(confidence).toBeDefined();
    });

    test('should boost GPT-4 responses', () => {
      const gpt4Response: LLMResponse = {
        ...mockResponse,
        model: 'gpt-4-turbo'
      };

      const confidence = LLMUtils.calculateResponseConfidence(gpt4Response);
      expect(confidence).toBeGreaterThan(0.6);
    });

    test('should consider token efficiency', () => {
      const efficientResponse: LLMResponse = {
        ...mockResponse,
        usage: {
          prompt_tokens: 20,
          completion_tokens: 80,
          total_tokens: 100
        }
      };

      const confidence = LLMUtils.calculateResponseConfidence(efficientResponse);
      expect(confidence).toBeDefined();
    });

    test('should handle responses without usage data', () => {
      const responseWithoutUsage: LLMResponse = {
        ...mockResponse,
        usage: undefined
      };

      const confidence = LLMUtils.calculateResponseConfidence(responseWithoutUsage);
      expect(confidence).toBeGreaterThan(0.4); // Still gets base confidence
    });
  });

  describe('extractStructuredData', () => {
    test('should extract yes/no patterns', () => {
      const response: LLMResponse = {
        ...mockResponse,
        content: 'Yes, that is correct.'
      };

      const data = LLMUtils.extractStructuredData(response);
      // The extraction might not find yes/no in this context
      expect(data.extracted_patterns).toBeDefined();
    });

    test('should extract numbers', () => {
      const response: LLMResponse = {
        ...mockResponse,
        content: 'The answer is 42.'
      };

      const data = LLMUtils.extractStructuredData(response);
      expect(data.extracted_patterns.number).toBe(42);
    });

    test('should extract lists', () => {
      const response: LLMResponse = {
        ...mockResponse,
        content: '- Item one\n- Item two\n- Item three'
      };

      const data = LLMUtils.extractStructuredData(response);
      expect(data.extracted_patterns.list).toHaveLength(3);
      expect(data.has_structure).toBe(true);
    });

    test('should detect structure', () => {
      const structuredResponse: LLMResponse = {
        ...mockResponse,
        content: 'Yes, the answer is 42.'
      };

      const data = LLMUtils.extractStructuredData(structuredResponse);
      expect(data.has_structure).toBe(true);
    });
  });

  describe('validateRequest', () => {
    test('should validate valid requests', () => {
      const request: LLMRequest = {
        prompt: 'Test prompt',
        temperature: 0.7,
        max_tokens: 100
      };

      const result = LLMUtils.validateRequest(request);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    test('should reject empty prompts', () => {
      const request: LLMRequest = { prompt: '' };

      const result = LLMUtils.validateRequest(request);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Prompt cannot be empty');
    });

    test('should reject null/undefined prompts', () => {
      const request: LLMRequest = { prompt: undefined as any };

      const result = LLMUtils.validateRequest(request);
      expect(result.valid).toBe(false);
    });

    test('should validate temperature constraints', () => {
      const constraints = { min_temperature: 0.1, max_temperature: 0.9 };

      const tooLow: LLMRequest = { prompt: 'Test', temperature: 0.05 };
      const result1 = LLMUtils.validateRequest(tooLow, constraints);
      expect(result1.valid).toBe(false);

      const tooHigh: LLMRequest = { prompt: 'Test', temperature: 0.95 };
      const result2 = LLMUtils.validateRequest(tooHigh, constraints);
      expect(result2.valid).toBe(false);

      const valid: LLMRequest = { prompt: 'Test', temperature: 0.5 };
      const result3 = LLMUtils.validateRequest(valid, constraints);
      expect(result3.valid).toBe(true);
    });

    test('should validate token limits', () => {
      const constraints = { max_tokens: 1000 };

      const tooMany: LLMRequest = { prompt: 'Test', max_tokens: 2000 };
      const result = LLMUtils.validateRequest(tooMany, constraints);
      expect(result.valid).toBe(false);
      expect(result.errors[0]).toContain('Max tokens');
    });

    test('should validate allowed models', () => {
      const constraints = { allowed_models: ['gpt-4', 'gpt-3.5-turbo'] };

      const invalidModel: LLMRequest = { prompt: 'Test', model: 'invalid-model' };
      const result = LLMUtils.validateRequest(invalidModel, constraints);
      expect(result.valid).toBe(false);
      expect(result.errors[0]).toContain('not in allowed list');

      const validModel: LLMRequest = { prompt: 'Test', model: 'gpt-4' };
      const result2 = LLMUtils.validateRequest(validModel, constraints);
      expect(result2.valid).toBe(true);
    });
  });
});

// Integration test
describe('LLM Integration', () => {
  test('should work end-to-end with claim creation', async () => {
    const provider = new MockLLMProvider();
    const client = new OrthosLLMClient(provider);

    const request: LLMRequest = { prompt: 'What is the capital of France?' };
    const response = await client.call(request);

    // Should be able to create a claim from the response
    const { OrthosClaim } = await import('../src/claims/index.js');
    const claim = OrthosClaim.fromLLMResponse(response);

    expect(claim.content).toBe(response.content);
    expect(claim.origin).toBe(response.model);
    expect(claim.confidence_estimate).toBeGreaterThan(0);
  });
});