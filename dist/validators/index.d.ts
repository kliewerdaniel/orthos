import { BaseNode } from '../nodes/base.js';
/**
 * Validator for checking logical consistency within claims
 */
export declare class ConsistencyValidator extends BaseNode {
    constructor(id?: string);
    transform(inputs: Record<string, any>): Promise<any>;
    private validateClaimConsistency;
}
/**
 * Validator for detecting redundant or duplicate information
 */
export declare class RedundancyValidator extends BaseNode {
    constructor(id?: string);
    transform(inputs: Record<string, any>): Promise<any>;
    private validateClaimRedundancy;
    private calculateSimilarity;
}
/**
 * Validator for identifying contradictory claims
 */
export declare class ContradictionValidator extends BaseNode {
    constructor(id?: string);
    transform(inputs: Record<string, any>): Promise<any>;
    private validateClaimContradictions;
    private detectContradiction;
    private areOppositeOperators;
}
/**
 * Composite validator that runs all three validation types
 */
export declare class ComprehensiveValidator extends BaseNode {
    private consistency_validator;
    private redundancy_validator;
    private contradiction_validator;
    constructor(id?: string);
    transform(inputs: Record<string, any>): Promise<any>;
}
