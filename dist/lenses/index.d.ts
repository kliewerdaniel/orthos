import { PersonaLens, Persona, CognitiveGraph, CognitiveTraceObject, PersonaValidationResult, ConstraintStatus, ExecutionResult } from '../types/index.js';
/**
 * Persona Lens implementation - applies persona constraints as filters
 */
export declare class OrthosPersonaLens implements PersonaLens {
    persona: Persona;
    constructor(persona: Persona);
    /**
     * Filter cognitive graph based on persona constraints
     * This removes or modifies nodes/edges that violate persona boundaries
     */
    filterGraph(graph: CognitiveGraph): CognitiveGraph;
    /**
     * Filter execution inputs based on persona constraints
     */
    filterInputs(inputs: Record<string, any>): Record<string, any>;
    /**
     * Filter execution outputs based on persona constraints
     */
    filterOutputs(outputs: Record<string, any>): Record<string, any>;
    /**
     * Validate that execution trace complies with persona constraints
     */
    validateExecution(trace: CognitiveTraceObject[]): PersonaValidationResult;
    /**
     * Check if a specific operation is allowed under persona constraints
     */
    isOperationAllowed(operation: string, context: Record<string, any>): boolean;
    /**
     * Get current status of all persona constraints
     */
    getConstraintStatus(): ConstraintStatus[];
    private applyAbstractionConstraints;
    private applyOperationalConstraints;
    private applyEthicalConstraints;
    private applyContextSizeLimits;
    private applyAmbiguityFilters;
    private applyTopicFilters;
    private applyCompressionRequirements;
    private applyComplexityConstraints;
    private applySafetyFilters;
    private validateLocalInference;
    private validateOperationalConstraints;
    private validateEthicalConstraints;
    private validateEvidenceRequirements;
    private removeParallelPaths;
    private calculateTotalExecutionTime;
    private estimateMemoryUsage;
}
/**
 * Factory for creating persona lenses
 */
export declare class PersonaLensFactory {
    static createLens(persona: Persona): PersonaLens;
    static createLensForPersonaId(_registry: any, persona_id: string): PersonaLens | null;
}
/**
 * Integration utilities for persona constraints
 */
export declare class PersonaIntegrationUtils {
    /**
     * Apply persona constraints to an execution result
     */
    static applyPersonaConstraintsToResult(result: ExecutionResult, lens: PersonaLens): ExecutionResult;
    /**
     * Check if an operation should be blocked by persona constraints
     */
    static shouldBlockOperation(operation: string, context: Record<string, any>, lens: PersonaLens): boolean;
    /**
     * Get persona compliance report for an execution
     */
    static generateComplianceReport(trace: CognitiveTraceObject[], lens: PersonaLens): string;
}
