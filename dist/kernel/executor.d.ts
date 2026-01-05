import { CognitiveGraph, ExecutionResult, CognitiveTraceObject } from '../types/index.js';
/**
 * Core execution engine ensuring deterministic, replayable runs
 */
export declare class DeterministicExecutor {
    private graph;
    private recorder;
    constructor(graph: CognitiveGraph);
    /**
     * Execute the cognitive graph with given inputs
     */
    execute(inputs: Record<string, any>): Promise<ExecutionResult>;
    /**
     * Replay execution from a saved trace
     */
    replay(trace: CognitiveTraceObject[]): Promise<ExecutionResult>;
    /**
     * Perform topological sort to determine execution order
     * Returns nodes in the order they should be executed (dependencies first)
     */
    private topological_sort;
    /**
     * Prepare inputs for a specific node based on graph structure
     * Each node receives all data that has been produced by previous nodes in the execution
     */
    private prepare_node_inputs;
    /**
     * Get parent step numbers for a node
     */
    private get_parent_steps;
}
