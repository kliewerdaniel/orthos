import { v4 as uuidv4 } from 'uuid';
import { createHash } from 'crypto';
import {
  Claim,
  ClaimValidationResult,
  LLMResponse,
  ValidationMetrics
} from '../types/index.js';

/**
 * Core Claim class - wraps LLM outputs with structural validation requirements
 */
export class OrthosClaim implements Claim {
  public id: string;
  public content: string;
  public origin: string;
  public confidence_estimate: number;
  public generated_at: string;
  public context_hash: string;
  public requires_validation: boolean;
  public validation_results: ClaimValidationResult[];

  constructor(
    content: string,
    origin: string,
    context?: Record<string, any>,
    initial_confidence: number = 0.5
  ) {
    this.id = uuidv4();
    this.content = content;
    this.origin = origin;
    this.confidence_estimate = Math.max(0, Math.min(1, initial_confidence)); // Clamp to 0-1
    this.generated_at = new Date().toISOString();
    this.context_hash = this.generateContextHash(context || {});
    this.requires_validation = true;
    this.validation_results = [];
  }

  /**
   * Create a claim from an LLM response
   */
  static fromLLMResponse(response: LLMResponse, context?: Record<string, any>): OrthosClaim {
    // Calculate initial confidence based on structural metrics, not "reward models"
    const confidence = calculateStructuralConfidence(response);

    return new OrthosClaim(
      response.content,
      response.model,
      context,
      confidence
    );
  }

  /**
   * Add a validation result to this claim
   */
  addValidationResult(result: ClaimValidationResult): void {
    this.validation_results.push(result);
    this.updateConfidence();
  }

  /**
   * Get the current overall confidence after all validations
   */
  getOverallConfidence(): number {
    if (this.validation_results.length === 0) {
      return this.confidence_estimate;
    }

    // Calculate confidence propagation based on validation results
    let total_impact = 0;
    let validation_weight = 0;

    for (const result of this.validation_results) {
      // Weight validations by their severity/confidence impact
      const weight = Math.abs(result.confidence_impact);
      total_impact += result.confidence_impact * weight;
      validation_weight += weight;
    }

    if (validation_weight === 0) {
      return this.confidence_estimate;
    }

    // Combine base confidence with validation impacts
    const validation_adjustment = total_impact / validation_weight;
    const final_confidence = this.confidence_estimate + validation_adjustment;

    // Clamp to valid range
    return Math.max(0, Math.min(1, final_confidence));
  }

  /**
   * Check if claim passes all validations
   */
  passesValidation(): boolean {
    return this.validation_results.every(result => result.passed);
  }

  /**
   * Get validation metrics summary
   */
  getValidationMetrics(): ValidationMetrics {
    const passed_validations = this.validation_results.filter(r => r.passed).length;
    const total_validations = this.validation_results.length;

    const consistency_score = total_validations > 0 ? passed_validations / total_validations : 1.0;

    // For a single claim, redundancy and contradiction are not applicable
    // (these are inter-claim metrics)
    const redundancy_score = 0.0;
    const contradiction_score = 0.0;

    return {
      consistency_score,
      redundancy_score,
      contradiction_score,
      overall_confidence: this.getOverallConfidence()
    };
  }

  /**
   * Mark claim as no longer requiring validation
   */
  finalize(): void {
    this.requires_validation = false;
  }

  /**
   * Generate a hash of the context for reproducibility tracking
   */
  private generateContextHash(context: Record<string, any>): string {
    const contextString = JSON.stringify(context, Object.keys(context).sort());
    return createHash('sha256').update(contextString).digest('hex').substring(0, 16);
  }

  /**
   * Update confidence based on validation results
   */
  private updateConfidence(): void {
    // Confidence is calculated dynamically via getOverallConfidence()
    // This method can be used for caching or side effects if needed
  }
}

/**
 * Calculate initial confidence based on structural metrics of the LLM response
 * This is NOT a "reward model" - it's based on measurable structural properties
 */
function calculateStructuralConfidence(response: LLMResponse): number {
  let confidence = 0.5; // Base confidence

  // Factor 1: Response completeness
  if (response.content && response.content.length > 10) {
    confidence += 0.1;
  }

  // Factor 2: Token efficiency (not wasting tokens)
  if (response.usage) {
    const efficiency = response.usage.completion_tokens / response.usage.total_tokens;
    if (efficiency > 0.5) {
      confidence += 0.1;
    } else if (efficiency < 0.2) {
      confidence -= 0.1; // Too verbose
    }
  }

  // Factor 3: Clean completion (not cut off)
  if (response.finish_reason === 'stop') {
    confidence += 0.1;
  } else if (response.finish_reason === 'length') {
    confidence -= 0.2; // Response was truncated
  }

  // Factor 4: Model reliability (simplified - could be expanded)
  if (response.model.includes('gpt-4')) {
    confidence += 0.1;
  }

  return Math.max(0, Math.min(1, confidence));
}

/**
 * Utility functions for working with claims
 */
export class ClaimUtils {
  /**
   * Calculate aggregate metrics across multiple claims
   */
  static calculateAggregateMetrics(claims: Claim[]): ValidationMetrics {
    if (claims.length === 0) {
      return {
        consistency_score: 1.0,
        redundancy_score: 0.0,
        contradiction_score: 0.0,
        overall_confidence: 1.0
      };
    }

    const individual_metrics = claims.map(claim => claim.getValidationMetrics());

    return {
      consistency_score: individual_metrics.reduce((sum, m) => sum + m.consistency_score, 0) / claims.length,
      redundancy_score: this.calculateRedundancyScore(claims),
      contradiction_score: this.calculateContradictionScore(claims),
      overall_confidence: individual_metrics.reduce((sum, m) => sum + m.overall_confidence, 0) / claims.length
    };
  }

  /**
   * Calculate redundancy score across claims
   */
  private static calculateRedundancyScore(claims: Claim[]): number {
    if (claims.length < 2) return 0.0;

    let total_similarity = 0;
    let pair_count = 0;

    for (let i = 0; i < claims.length; i++) {
      for (let j = i + 1; j < claims.length; j++) {
        const similarity = this.calculateContentSimilarity(claims[i].content, claims[j].content);
        total_similarity += similarity;
        pair_count++;
      }
    }

    return pair_count > 0 ? total_similarity / pair_count : 0.0;
  }

  /**
   * Calculate contradiction score across claims
   */
  private static calculateContradictionScore(claims: Claim[]): number {
    // Simplified contradiction detection - in practice this would use more sophisticated NLP
    // For now, just check for direct logical contradictions in simple statements
    if (claims.length < 2) return 0.0;

    let contradiction_count = 0;

    for (let i = 0; i < claims.length; i++) {
      for (let j = i + 1; j < claims.length; j++) {
        if (this.areContradictory(claims[i].content, claims[j].content)) {
          contradiction_count++;
        }
      }
    }

    return contradiction_count / (claims.length * (claims.length - 1) / 2);
  }

  /**
   * Simple content similarity calculation (cosine similarity of word sets)
   */
  private static calculateContentSimilarity(text1: string, text2: string): number {
    const words1 = new Set(text1.toLowerCase().split(/\W+/).filter(w => w.length > 2));
    const words2 = new Set(text2.toLowerCase().split(/\W+/).filter(w => w.length > 2));

    const intersection = new Set([...words1].filter(w => words2.has(w)));
    const union = new Set([...words1, ...words2]);

    return union.size > 0 ? intersection.size / union.size : 0.0;
  }

  /**
   * Simple contradiction detection for demo purposes
   * In production, this would use proper logical analysis
   */
  private static areContradictory(text1: string, text2: string): boolean {
    const contradictions = [
      ['yes', 'no'],
      ['true', 'false'],
      ['correct', 'incorrect'],
      ['valid', 'invalid']
    ];

    const text1_lower = text1.toLowerCase();
    const text2_lower = text2.toLowerCase();

    return contradictions.some(([a, b]) =>
      (text1_lower.includes(a) && text2_lower.includes(b)) ||
      (text1_lower.includes(b) && text2_lower.includes(a))
    );
  }
}