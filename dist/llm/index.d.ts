import { LLMRequest, LLMResponse } from '../types/index.js';
/**
 * Abstract base class for LLM providers
 * Provides structured interface without decision-making logic
 */
export declare abstract class LLMProvider {
    protected model_name: string;
    constructor(model_name: string);
    /**
     * Get the model identifier
     */
    get model(): string;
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
export declare class MockLLMProvider extends LLMProvider {
    private responses;
    private call_count;
    constructor(model_name?: string);
    call(request: LLMRequest): Promise<LLMResponse>;
    isAvailable(): Promise<boolean>;
    getMetadata(): Record<string, any>;
    private setupMockResponses;
    private generateMockContent;
    private hashString;
}
/**
 * Structured LLM client that enforces constraints
 * No decision-making logic - just structured interface
 */
export declare class OrthosLLMClient {
    private provider;
    private constraints;
    constructor(provider: LLMProvider, constraints?: LLMConstraints);
    /**
     * Make a constrained LLM call
     * Applies structural constraints without making decisions
     */
    call(request: LLMRequest): Promise<LLMResponse>;
    /**
     * Get provider information
     */
    getProviderInfo(): {
        model: string;
        available: boolean;
        metadata: Record<string, any>;
    };
    /**
     * Apply structural constraints to the request
     */
    private applyConstraints;
    /**
     * Validate response (log warnings but don't reject)
     */
    private validateResponse;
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
export declare class LLMProviderFactory {
    static createMockProvider(model_name?: string): LLMProvider;
}
/**
 * Utility functions for LLM operations
 */
export declare class LLMUtils {
    /**
     * Calculate structural confidence score for an LLM response
     * Based on measurable properties, not "reward models"
     */
    static calculateResponseConfidence(response: LLMResponse): number;
    /**
     * Extract structured information from LLM response
     * Basic implementation - can be extended with more sophisticated parsing
     */
    static extractStructuredData(response: LLMResponse): Record<string, any>;
    /**
     * Validate LLM request against constraints
     */
    static validateRequest(request: LLMRequest, constraints?: LLMConstraints): {
        valid: boolean;
        errors: string[];
    };
}
