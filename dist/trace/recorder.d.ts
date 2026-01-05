import { CognitiveTraceObject } from '../types/index.js';
/**
 * Records and manages execution traces for replayability and analysis
 */
export declare class TraceRecorder {
    private trace;
    /**
     * Record a single execution step
     */
    record(step: CognitiveTraceObject): void;
    /**
     * Get the current trace
     */
    get_trace(): CognitiveTraceObject[];
    /**
     * Clear the current trace
     */
    clear(): void;
    /**
     * Get the length of the current trace
     */
    get length(): number;
    /**
     * Save trace to a JSON file
     */
    save_to_file(file_path: string): Promise<void>;
    /**
     * Load trace from a JSON file
     */
    load_from_file(file_path: string): Promise<CognitiveTraceObject[]>;
    /**
     * Get a specific step by index
     */
    get_step(index: number): CognitiveTraceObject | undefined;
    /**
     * Find steps by node ID
     */
    find_steps_by_node(node_id: string): CognitiveTraceObject[];
    /**
     * Get the last step in the trace
     */
    get_last_step(): CognitiveTraceObject | undefined;
    /**
     * Validate trace integrity
     * Checks that step numbers are sequential and parent relationships are valid
     */
    validate_trace(): {
        valid: boolean;
        errors: string[];
    };
}
