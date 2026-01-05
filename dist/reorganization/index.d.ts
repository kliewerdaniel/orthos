import { CognitiveGraph, StressMetrics, StressThresholds, ReorganizationAction, ReorganizationPlan, CognitiveTraceObject } from '../types/index.js';
/**
 * Cognitive Reorganization Engine (CRE)
 * Monitors system stress and triggers structural adaptations
 */
export declare class CognitiveReorganizationEngine {
    private analyzer;
    private thresholds;
    private reorganization_history;
    constructor(thresholds: StressThresholds);
    /**
     * Analyze trace and determine if reorganization is needed
     */
    analyzeTrace(trace: CognitiveTraceObject[]): {
        should_reorganize: boolean;
        stress_metrics: StressMetrics;
        reorganization_plan?: ReorganizationPlan;
    };
    /**
     * Execute a reorganization plan on a cognitive graph
     */
    reorganize(graph: CognitiveGraph, plan: ReorganizationPlan): CognitiveGraph;
    /**
     * Create a reorganization plan based on stress analysis
     */
    private createReorganizationPlan;
    /**
     * Create actions to address contradiction stress
     */
    private createContradictionActions;
    /**
     * Create actions to address validation stress
     */
    private createValidationActions;
    /**
     * Create actions to address entropy/complexity stress
     */
    private createEntropyActions;
    /**
     * Create actions to address correction loop stress
     */
    private createLoopActions;
    /**
     * Create actions to address trace length stress
     */
    private createLengthActions;
    /**
     * Create actions to address confidence stress
     */
    private createConfidenceActions;
    /**
     * Create a reset action as fallback
     */
    private createResetAction;
    /**
     * Execute a single reorganization action
     */
    private executeAction;
    /**
     * Disable a node (remove from graph)
     */
    private disableNode;
    /**
     * Enable a node (would typically re-add from a disabled pool)
     */
    private enableNode;
    /**
     * Prune edges based on criteria
     */
    private pruneEdges;
    /**
     * Remove edges that create cycles
     */
    private removeCyclicEdges;
    /**
     * Reduce abstraction level (simplify processing)
     */
    private reduceAbstractionLevel;
    /**
     * Count contradictions per node
     */
    private countNodeContradictions;
    /**
     * Identify nodes involved in correction loops
     */
    private identifyLoopNodes;
    /**
     * Assess the risk level of a reorganization plan
     */
    private assessRiskLevel;
    /**
     * Get reorganization history
     */
    getReorganizationHistory(): ReorganizationAction[];
    /**
     * Generate a reorganization report
     */
    generateReport(metrics: StressMetrics, plan?: ReorganizationPlan): string;
}
