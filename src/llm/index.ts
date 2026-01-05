import { LLMRequest, LLMResponse } from '../types/index.js';

/**
 * Abstract base class for LLM providers
 * Provides structured interface without decision-making logic
 */
export abstract class LLMProvider {
  protected model_name: string;

  constructor(model_name: string) {
    this.model_name = model_name;
  }

  /**
   * Get the model identifier
   */
  get model(): string {
    return this.model_name;
  }

  /**
   * Make a structured LLM call
   * This is the only method that should be called - no decision logic here
   */
  abstract call(request: LLMRequest): Promise<LLMResponse>;

  /**
   * Check if the provider is available
   */
  abstract isAvailable(): Promise<boolean>;

  /**
   * Get provider-specific metadata
   */
  abstract getMetadata(): Record<string, any>;
}

/**
 * Mock LLM provider for testing and development
 * Provides deterministic responses for testing validation logic
 */
export class MockLLMProvider extends LLMProvider {
  private responses: Map<string, LLMResponse>;
  private call_count: number;

  constructor(model_name: string = 'mock-gpt-4') {
    super(model_name);
    this.responses = new Map();
    this.call_count = 0;

    // Pre-configured responses for testing
    this.setupMockResponses();
  }

  async call(request: LLMRequest): Promise<LLMResponse> {
    this.call_count++;

    // Create a deterministic response based on the prompt hash
    const prompt_hash = this.hashString(request.prompt);
    const mock_response = this.responses.get(prompt_hash);

    if (mock_response) {
      return mock_response;
    }

    // Generate a simple mock response
    const content = this.generateMockContent(request.prompt);
    const response: LLMResponse = {
      content,
      model: this.model_name,
      usage: {
        prompt_tokens: Math.floor(request.prompt.length / 4),
        completion_tokens: Math.floor(content.length / 4),
        total_tokens: Math.floor((request.prompt.length + content.length) / 4)
      },
      finish_reason: 'stop',
      timestamp: new Date().toISOString()
    };

    // Cache the response for consistency
    this.responses.set(prompt_hash, response);

    return response;
  }

  async isAvailable(): Promise<boolean> {
    return true; // Mock provider is always available
  }

  getMetadata(): Record<string, any> {
    return {
      provider: 'mock',
      model: this.model_name,
      call_count: this.call_count,
      response_cache_size: this.responses.size
    };
  }

  private setupMockResponses(): void {
    // Add some specific test responses
    const test_cases = [
      {
        prompt: 'What is 2 + 2?',
        response: '2 + 2 equals 4.'
      },
      {
        prompt: 'Is the sky blue?',
        response: 'Yes, the sky appears blue due to Rayleigh scattering.'
      },
      {
        prompt: 'Analyze this claim: The Earth is flat.',
        response: 'The claim that "The Earth is flat" is incorrect. Scientific evidence shows the Earth is an oblate spheroid.'
      },
      {
        prompt: 'Generate a contradictory statement about colors.',
        response: 'The color red is actually blue, not red.'
      }
    ];

    for (const test_case of test_cases) {
      const response: LLMResponse = {
        content: test_case.response,
        model: this.model_name,
        usage: {
          prompt_tokens: Math.floor(test_case.prompt.length / 4),
          completion_tokens: Math.floor(test_case.response.length / 4),
          total_tokens: Math.floor((test_case.prompt.length + test_case.response.length) / 4)
        },
        finish_reason: 'stop',
        timestamp: new Date().toISOString()
      };

      this.responses.set(this.hashString(test_case.prompt), response);
    }
  }

  private generateMockContent(prompt: string): string {
    // Simple pattern-based response generation for testing
    const lower_prompt = prompt.toLowerCase();

    if (lower_prompt.includes('what is') && lower_prompt.includes('+')) {
      // Handle math questions
      return 'Let me calculate that for you.';
    }

    if (lower_prompt.includes('is') && lower_prompt.includes('?')) {
      // Handle yes/no questions
      return Math.random() > 0.5 ? 'Yes.' : 'No.';
    }

    if (lower_prompt.includes('analyze') || lower_prompt.includes('explain')) {
      // Handle analysis requests
      return 'Based on the available information, here is my analysis.';
    }

    // Default response
    return 'I understand your request. Here is my response.';
  }

  private hashString(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString();
  }
}

/**
 * Structured LLM client that enforces constraints
 * No decision-making logic - just structured interface
 */
export class OrthosLLMClient {
  private provider: LLMProvider;
  private constraints: LLMConstraints;

  constructor(provider: LLMProvider, constraints: LLMConstraints = {}) {
    this.provider = provider;
    this.constraints = {
      max_temperature: 0.5, // Conservative default
      min_temperature: 0.0,
      max_tokens: 1000,
      ...constraints
    };
  }

  /**
   * Make a constrained LLM call
   * Applies structural constraints without making decisions
   */
  async call(request: LLMRequest): Promise<LLMResponse> {
    // Apply constraints to the request
    const constrained_request = this.applyConstraints(request);

    // Make the call
    const response = await this.provider.call(constrained_request);

    // Validate response against constraints (but don't reject - just log)
    this.validateResponse(response);

    return response;
  }

  /**
   * Get provider information
   */
  getProviderInfo(): { model: string; available: boolean; metadata: Record<string, any> } {
    return {
      model: this.provider.model,
      available: true, // Assume available for now
      metadata: this.provider.getMetadata()
    };
  }

  /**
   * Apply structural constraints to the request
   */
  private applyConstraints(request: LLMRequest): LLMRequest {
    const constrained: LLMRequest = { ...request };

    // Temperature constraints
    if (constrained.temperature !== undefined) {
      constrained.temperature = Math.max(
        this.constraints.min_temperature || 0,
        Math.min(this.constraints.max_temperature || 1, constrained.temperature)
      );
    } else {
      // Default to low temperature for determinism
      constrained.temperature = 0.1;
    }

    // Token limits
    if (constrained.max_tokens !== undefined) {
      constrained.max_tokens = Math.min(
        this.constraints.max_tokens || 4000,
        constrained.max_tokens
      );
    }

    // Ensure model is specified
    if (!constrained.model) {
      constrained.model = this.provider.model;
    }

    return constrained;
  }

  /**
   * Validate response (log warnings but don't reject)
   */
  private validateResponse(response: LLMResponse): void {
    const warnings: string[] = [];

    // Check token usage
    if (response.usage && this.constraints.max_tokens) {
      if (response.usage.completion_tokens > this.constraints.max_tokens) {
        warnings.push(`Response exceeded token limit: ${response.usage.completion_tokens} > ${this.constraints.max_tokens}`);
      }
    }

    // Check for truncation
    if (response.finish_reason === 'length') {
      warnings.push('Response was truncated due to length limit');
    }

    // Log warnings if any
    if (warnings.length > 0) {
      console.warn(`LLM Response Warnings for ${response.model}:`, warnings);
    }
  }
}

/**
 * Constraints for LLM usage
 */
export interface LLMConstraints {
  max_temperature?: number;
  min_temperature?: number;
  max_tokens?: number;
  allowed_models?: string[];
  require_stop_finish_reason?: boolean;
}

/**
 * Factory for creating LLM providers
 */
export class LLMProviderFactory {
  static createMockProvider(model_name?: string): LLMProvider {
    return new MockLLMProvider(model_name);
  }

  // Future: Add real provider implementations
  // static createOpenAIProvider(api_key: string, model: string): LLMProvider {
  //   return new OpenAILLMProvider(api_key, model);
  // }
}

/**
 * Utility functions for LLM operations
 */
export class LLMUtils {
  /**
   * Calculate structural confidence score for an LLM response
   * Based on measurable properties, not "reward models"
   */
  static calculateResponseConfidence(response: LLMResponse): number {
    let confidence = 0.5; // Base confidence

    // Response completeness
    if (response.content && response.content.length > 50) {
      confidence += 0.2;
    }

    // Token efficiency
    if (response.usage) {
      const efficiency = response.usage.completion_tokens / response.usage.total_tokens;
      if (efficiency > 0.6) {
        confidence += 0.1;
      } else if (efficiency < 0.3) {
        confidence -= 0.1;
      }
    }

    // Clean completion
    if (response.finish_reason === 'stop') {
      confidence += 0.1;
    }

    // Model quality indicator
    if (response.model.includes('gpt-4')) {
      confidence += 0.1;
    }

    return Math.max(0, Math.min(1, confidence));
  }

  /**
   * Extract structured information from LLM response
   * Basic implementation - can be extended with more sophisticated parsing
   */
  static extractStructuredData(response: LLMResponse): Record<string, any> {
    const content = response.content;

    // Simple pattern matching for common structures
    const patterns = {
      yes_no: /^(yes|no)$/i.test(content.trim()) ? content.trim().toLowerCase() : null,
      number: content.match(/\d+(\.\d+)?/) ? parseFloat(content.match(/\d+(\.\d+)?/)![0]) : null,
      list: content.split(/\n\s*[-*]\s*/).filter(item => item.trim().length > 0)
    };

    return {
      raw_content: content,
      extracted_patterns: patterns,
      has_structure: Object.values(patterns).some(v => v !== null && (!Array.isArray(v) || v.length > 1))
    };
  }

  /**
   * Validate LLM request against constraints
   */
  static validateRequest(request: LLMRequest, constraints: LLMConstraints = {}): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Temperature validation
    if (request.temperature !== undefined) {
      if (constraints.min_temperature !== undefined && request.temperature < constraints.min_temperature) {
        errors.push(`Temperature ${request.temperature} below minimum ${constraints.min_temperature}`);
      }
      if (constraints.max_temperature !== undefined && request.temperature > constraints.max_temperature) {
        errors.push(`Temperature ${request.temperature} above maximum ${constraints.max_temperature}`);
      }
    }

    // Token limit validation
    if (request.max_tokens !== undefined && constraints.max_tokens !== undefined) {
      if (request.max_tokens > constraints.max_tokens) {
        errors.push(`Max tokens ${request.max_tokens} exceeds limit ${constraints.max_tokens}`);
      }
    }

    // Model validation
    if (constraints.allowed_models && request.model) {
      if (!constraints.allowed_models.includes(request.model)) {
        errors.push(`Model ${request.model} not in allowed list: ${constraints.allowed_models.join(', ')}`);
      }
    }

    // Prompt validation
    if (!request.prompt || request.prompt.trim().length === 0) {
      errors.push('Prompt cannot be empty');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}