import { BaseNode } from '../nodes/base.js';
import { ClaimUtils } from '../claims/index.js';
/**
 * Validator for checking logical consistency within claims
 */
export class ConsistencyValidator extends BaseNode {
    constructor(id = 'consistency_validator.v1') {
        super(id, '1.0.0', {
            type: 'object',
            properties: {
                claims: {
                    type: 'array',
                    items: { type: 'object' }
                }
            },
            required: ['claims']
        }, {
            type: 'object',
            properties: {
                validation_results: {
                    type: 'array',
                    items: { type: 'object' }
                },
                overall_score: { type: 'number' }
            },
            required: ['validation_results', 'overall_score']
        });
    }
    async transform(inputs) {
        const { claims } = inputs;
        const validation_results = [];
        let total_score = 0;
        for (const claim of claims) {
            const result = this.validateClaimConsistency(claim);
            validation_results.push(result);
            total_score += result.confidence_impact;
        }
        const overall_score = validation_results.length > 0 ? total_score / validation_results.length : 1.0;
        return {
            outputs: {
                validation_results,
                overall_score
            },
            assumptions: [`Consistency validation completed for ${claims.length} claims`],
            confidence: Math.max(0, Math.min(1, overall_score + 0.5)) // Convert to 0-1 range
        };
    }
    validateClaimConsistency(claim) {
        let passed = true;
        let confidence_impact = 0;
        const issues = [];
        // Check for logical consistency within the claim itself
        const content = claim.content.toLowerCase();
        // Look for self-contradictory statements
        const contradictions = [
            ['is', 'is not'],
            ['can', 'cannot'],
            ['will', 'will not'],
            ['true', 'false'],
            ['yes', 'no']
        ];
        for (const [a, b] of contradictions) {
            if (content.includes(a) && content.includes(b)) {
                passed = false;
                confidence_impact -= 0.3;
                issues.push(`Self-contradiction detected: contains both "${a}" and "${b}"`);
            }
        }
        // Check for overly vague language that reduces confidence
        const vague_words = ['maybe', 'perhaps', 'possibly', 'might', 'could'];
        const vagueness_count = vague_words.reduce((count, word) => count + (content.split(word).length - 1), 0);
        if (vagueness_count > 2) {
            confidence_impact -= 0.1;
            issues.push('High level of vagueness detected');
        }
        // Check for concrete facts vs opinions
        const fact_indicators = ['is', 'was', 'are', 'were', 'has', 'have'];
        const opinion_indicators = ['think', 'believe', 'feel', 'seems'];
        const fact_score = fact_indicators.reduce((score, word) => score + (content.split(word).length - 1), 0);
        const opinion_score = opinion_indicators.reduce((score, word) => score + (content.split(word).length - 1), 0);
        if (fact_score > opinion_score) {
            confidence_impact += 0.1;
        }
        const details = issues.length > 0 ? issues.join('; ') : 'No consistency issues found';
        return {
            validator_id: this.id,
            validator_version: this.version,
            passed,
            confidence_impact,
            details,
            timestamp: new Date().toISOString()
        };
    }
}
/**
 * Validator for detecting redundant or duplicate information
 */
export class RedundancyValidator extends BaseNode {
    constructor(id = 'redundancy_validator.v1') {
        super(id, '1.0.0', {
            type: 'object',
            properties: {
                claims: {
                    type: 'array',
                    items: { type: 'object' }
                }
            },
            required: ['claims']
        }, {
            type: 'object',
            properties: {
                validation_results: {
                    type: 'array',
                    items: { type: 'object' }
                },
                redundancy_score: { type: 'number' },
                redundant_pairs: {
                    type: 'array',
                    items: { type: 'object' }
                }
            },
            required: ['validation_results', 'redundancy_score', 'redundant_pairs']
        });
    }
    async transform(inputs) {
        const { claims } = inputs;
        const validation_results = [];
        const redundant_pairs = [];
        // Calculate pairwise similarities
        for (let i = 0; i < claims.length; i++) {
            for (let j = i + 1; j < claims.length; j++) {
                const similarity = this.calculateSimilarity(claims[i].content, claims[j].content);
                if (similarity > 0.7) { // High similarity threshold
                    redundant_pairs.push({
                        claim1_id: claims[i].id,
                        claim2_id: claims[j].id,
                        similarity
                    });
                }
            }
        }
        // Create validation results for each claim
        for (const claim of claims) {
            const result = this.validateClaimRedundancy(claim, claims, redundant_pairs);
            validation_results.push(result);
        }
        const redundancy_score = redundant_pairs.length / (claims.length * (claims.length - 1) / 2);
        return {
            outputs: {
                validation_results,
                redundancy_score,
                redundant_pairs
            },
            assumptions: [`Redundancy analysis completed for ${claims.length} claims`],
            confidence: 1.0 - redundancy_score // Higher redundancy reduces confidence
        };
    }
    validateClaimRedundancy(claim, _all_claims, redundant_pairs) {
        // Check if this claim is part of any redundant pairs
        const redundant_connections = redundant_pairs.filter(pair => pair.claim1_id === claim.id || pair.claim2_id === claim.id);
        const is_redundant = redundant_connections.length > 0;
        const confidence_impact = is_redundant ? -0.2 : 0.1;
        const details = is_redundant
            ? `Claim is redundant with ${redundant_connections.length} other claims`
            : 'No redundancy detected';
        return {
            validator_id: this.id,
            validator_version: this.version,
            passed: !is_redundant, // Redundancy is considered a failure
            confidence_impact,
            details,
            timestamp: new Date().toISOString()
        };
    }
    calculateSimilarity(text1, text2) {
        const words1 = new Set(text1.toLowerCase().split(/\W+/).filter(w => w.length > 2));
        const words2 = new Set(text2.toLowerCase().split(/\W+/).filter(w => w.length > 2));
        const intersection = new Set([...words1].filter(w => words2.has(w)));
        const union = new Set([...words1, ...words2]);
        return union.size > 0 ? intersection.size / union.size : 0.0;
    }
}
/**
 * Validator for identifying contradictory claims
 */
export class ContradictionValidator extends BaseNode {
    constructor(id = 'contradiction_validator.v1') {
        super(id, '1.0.0', {
            type: 'object',
            properties: {
                claims: {
                    type: 'array',
                    items: { type: 'object' }
                }
            },
            required: ['claims']
        }, {
            type: 'object',
            properties: {
                validation_results: {
                    type: 'array',
                    items: { type: 'object' }
                },
                contradiction_score: { type: 'number' },
                contradictions: {
                    type: 'array',
                    items: { type: 'object' }
                }
            },
            required: ['validation_results', 'contradiction_score', 'contradictions']
        });
    }
    async transform(inputs) {
        const { claims } = inputs;
        const validation_results = [];
        const contradictions = [];
        // Find contradictions between pairs of claims
        for (let i = 0; i < claims.length; i++) {
            for (let j = i + 1; j < claims.length; j++) {
                const contradiction = this.detectContradiction(claims[i], claims[j]);
                if (contradiction) {
                    contradictions.push(contradiction);
                }
            }
        }
        // Create validation results for each claim
        for (const claim of claims) {
            const result = this.validateClaimContradictions(claim, contradictions);
            validation_results.push(result);
        }
        const contradiction_score = contradictions.length / (claims.length * (claims.length - 1) / 2);
        return {
            outputs: {
                validation_results,
                contradiction_score,
                contradictions
            },
            assumptions: [`Contradiction analysis completed for ${claims.length} claims`],
            confidence: 1.0 - contradiction_score // Higher contradictions reduce confidence
        };
    }
    validateClaimContradictions(claim, contradictions) {
        // Check if this claim is involved in any contradictions
        const claim_contradictions = contradictions.filter(c => c.claim1_id === claim.id || c.claim2_id === claim.id);
        const has_contradictions = claim_contradictions.length > 0;
        const confidence_impact = has_contradictions ? -0.4 : 0.1;
        const details = has_contradictions
            ? `Claim contradicts ${claim_contradictions.length} other claims`
            : 'No contradictions detected';
        return {
            validator_id: this.id,
            validator_version: this.version,
            passed: !has_contradictions, // Contradictions are considered failures
            confidence_impact,
            details,
            timestamp: new Date().toISOString()
        };
    }
    detectContradiction(claim1, claim2) {
        const text1 = claim1.content.toLowerCase();
        const text2 = claim2.content.toLowerCase();
        // Simple contradiction patterns for demonstration
        const contradiction_pairs = [
            ['yes', 'no'],
            ['true', 'false'],
            ['correct', 'incorrect'],
            ['valid', 'invalid'],
            ['possible', 'impossible'],
            ['exists', 'does not exist'],
            ['is', 'is not'],
            ['can', 'cannot'],
            ['will', 'will not']
        ];
        for (const [a, b] of contradiction_pairs) {
            const has_a_b = text1.includes(a) && text2.includes(b);
            const has_b_a = text1.includes(b) && text2.includes(a);
            if (has_a_b || has_b_a) {
                return {
                    claim1_id: claim1.id,
                    claim2_id: claim2.id,
                    description: `Direct contradiction detected: "${a}" vs "${b}"`,
                    severity: 0.8, // High severity for direct contradictions
                    evidence: [
                        `Claim 1 contains "${has_a_b ? a : b}"`,
                        `Claim 2 contains "${has_a_b ? b : a}"`
                    ]
                };
            }
        }
        // Check for numerical contradictions (e.g., "5 > 3" vs "5 < 3")
        const numerical_pattern = /(\d+)\s*([<>=]+)\s*(\d+)/g;
        const nums1 = [...text1.matchAll(numerical_pattern)];
        const nums2 = [...text2.matchAll(numerical_pattern)];
        for (const [, num1, op1, num2] of nums1) {
            for (const [, num3, op2, num4] of nums2) {
                if (num1 === num3 && num2 === num4) {
                    // Same numbers, different operators
                    if (this.areOppositeOperators(op1, op2)) {
                        return {
                            claim1_id: claim1.id,
                            claim2_id: claim2.id,
                            description: `Numerical contradiction: "${num1} ${op1} ${num2}" vs "${num3} ${op2} ${num4}"`,
                            severity: 0.9,
                            evidence: [
                                `Claim 1: "${num1} ${op1} ${num2}"`,
                                `Claim 2: "${num3} ${op2} ${num4}"`
                            ]
                        };
                    }
                }
            }
        }
        return null;
    }
    areOppositeOperators(op1, op2) {
        const opposites = {
            '>': '<=',
            '<': '>=',
            '>=': '<',
            '<=': '>',
            '==': '!=',
            '!=': '==',
            '=': '!='
        };
        return opposites[op1.trim()] === op2.trim() || opposites[op2.trim()] === op1.trim();
    }
}
/**
 * Composite validator that runs all three validation types
 */
export class ComprehensiveValidator extends BaseNode {
    consistency_validator;
    redundancy_validator;
    contradiction_validator;
    constructor(id = 'comprehensive_validator.v1') {
        super(id, '1.0.0', {
            type: 'object',
            properties: {
                claims: {
                    type: 'array',
                    items: { type: 'object' }
                }
            },
            required: ['claims']
        }, {
            type: 'object',
            properties: {
                overall_validation: { type: 'object' },
                consistency_results: { type: 'object' },
                redundancy_results: { type: 'object' },
                contradiction_results: { type: 'object' }
            },
            required: ['overall_validation', 'consistency_results', 'redundancy_results', 'contradiction_results']
        });
        this.consistency_validator = new ConsistencyValidator();
        this.redundancy_validator = new RedundancyValidator();
        this.contradiction_validator = new ContradictionValidator();
    }
    async transform(inputs) {
        const { claims } = inputs;
        // Run all validators
        const consistency_result = await this.consistency_validator.transform(inputs);
        const redundancy_result = await this.redundancy_validator.transform(inputs);
        const contradiction_result = await this.contradiction_validator.transform(inputs);
        // Combine results for overall validation
        // const all_validation_results = [
        //   ...consistency_result.outputs.validation_results,
        //   ...redundancy_result.outputs.validation_results,
        //   ...contradiction_result.outputs.validation_results
        // ];
        // Group by claim and calculate overall metrics
        // Note: we'd need to extend ClaimValidationResult to include claim_id
        // For now, this is a simplified implementation that just uses aggregate metrics
        // const claim_results = new Map<string, ClaimValidationResult[]>();
        // for (const result of all_validation_results) {
        //   // Implementation would go here
        // }
        const overall_validation = ClaimUtils.calculateAggregateMetrics(claims);
        return {
            outputs: {
                overall_validation,
                consistency_results: consistency_result.outputs,
                redundancy_results: redundancy_result.outputs,
                contradiction_results: contradiction_result.outputs
            },
            assumptions: [`Comprehensive validation completed for ${claims.length} claims`],
            confidence: overall_validation.overall_confidence
        };
    }
}
//# sourceMappingURL=index.js.map