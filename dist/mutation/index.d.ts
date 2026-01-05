import { CognitiveGraph, GraphMutation, GraphMutationOperation, ReorganizationRisk } from '../types/index.js';
/**
 * Graph mutation utilities for applying structural changes
 * Handles the safe modification of cognitive graphs during reorganization
 */
export declare class GraphMutationEngine {
    /**
     * Apply a mutation operation to a graph
     */
    static applyMutation(graph: CognitiveGraph, operation: GraphMutationOperation): CognitiveGraph;
    /**
     * Apply multiple mutations to a graph
     */
    static applyMutations(graph: CognitiveGraph, mutations: GraphMutationOperation[]): CognitiveGraph;
    /**
     * Create a mutation from a graph comparison
     */
    static createMutation(original: CognitiveGraph, modified: CognitiveGraph): GraphMutation;
    /**
     * Validate that a mutation can be safely applied
     */
    static validateMutation(graph: CognitiveGraph, operation: GraphMutationOperation): {
        valid: boolean;
        errors: string[];
    };
    /**
     * Assess the risk level of a set of mutations
     */
    static assessMutationRisk(mutations: GraphMutationOperation[]): ReorganizationRisk;
    /**
     * Generate a human-readable description of mutations
     */
    static describeMutations(mutations: GraphMutationOperation[]): string;
    private static addNode;
    private static removeNode;
    private static addEdge;
    private static removeEdge;
    private static modifyNode;
    private static traverseGraph;
    private static wouldCreateCycle;
}
/**
 * Utilities for graph analysis and optimization
 */
export declare class GraphAnalysisUtils {
    /**
     * Calculate graph complexity metrics
     */
    static calculateComplexityMetrics(graph: CognitiveGraph): {
        node_count: number;
        edge_count: number;
        average_degree: number;
        density: number;
        connected_components: number;
    };
    /**
     * Find critical paths in the graph
     */
    static findCriticalPaths(graph: CognitiveGraph): Array<{
        path: string[];
        length: number;
        complexity: number;
    }>;
    /**
     * Identify redundant nodes (nodes that don't contribute to output)
     */
    static findRedundantNodes(graph: CognitiveGraph): string[];
    private static findPaths;
    private static calculatePathComplexity;
    private static buildReverseGraph;
}
