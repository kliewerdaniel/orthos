import { Claim, ClaimValidationResult, LLMResponse, ValidationMetrics } from '../types/index.js';
/**
 * Core Claim class - wraps LLM outputs with structural validation requirements
 */
export declare class OrthosClaim implements Claim {
    id: string;
    content: string;
    origin: string;
    confidence_estimate: number;
    generated_at: string;
    context_hash: string;
    requires_validation: boolean;
    validation_results: ClaimValidationResult[];
    constructor(content: string, origin: string, context?: Record<string, any>, initial_confidence?: number);
    /**
     * Create a claim from an LLM response
     */
    static fromLLMResponse(response: LLMResponse, context?: Record<string, any>): OrthosClaim;
    /**
     * Add a validation result to this claim
     */
    addValidationResult(result: ClaimValidationResult): void;
    /**
     * Get the current overall confidence after all validations
     */
    getOverallConfidence(): number;
    /**
     * Check if claim passes all validations
     */
    passesValidation(): boolean;
    /**
     * Get validation metrics summary
     */
    getValidationMetrics(): ValidationMetrics;
    /**
     * Mark claim as no longer requiring validation
     */
    finalize(): void;
    /**
     * Generate a hash of the context for reproducibility tracking
     */
    private generateContextHash;
    /**
     * Update confidence based on validation results
     */
    private updateConfidence;
}
/**
 * Utility functions for working with claims
 */
export declare class ClaimUtils {
    /**
     * Calculate aggregate metrics across multiple claims
     */
    static calculateAggregateMetrics(claims: Claim[]): ValidationMetrics;
    /**
     * Calculate redundancy score across claims
     */
    private static calculateRedundancyScore;
    /**
     * Calculate contradiction score across claims
     */
    private static calculateContradictionScore;
    /**
     * Simple content similarity calculation (cosine similarity of word sets)
     */
    private static calculateContentSimilarity;
    /**
     * Simple contradiction detection for demo purposes
     * In production, this would use proper logical analysis
     */
    private static areContradictory;
}
