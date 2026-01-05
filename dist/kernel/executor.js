import { ErrorType } from '../types/index.js';
import { TraceRecorder } from '../trace/recorder.js';
/**
 * Core execution engine ensuring deterministic, replayable runs
 */
export class DeterministicExecutor {
    graph;
    recorder;
    constructor(graph) {
        this.graph = graph;
        this.recorder = new TraceRecorder();
    }
    /**
     * Execute the cognitive graph with given inputs
     */
    async execute(inputs) {
        this.recorder.clear();
        const errors = [];
        const outputs = {};
        try {
            // Determine execution order using topological sort
            const execution_order = this.topological_sort();
            if (!execution_order) {
                errors.push({
                    type: ErrorType.GRAPH_CYCLE,
                    message: 'Graph contains cycles and cannot be executed deterministically',
                    timestamp: new Date().toISOString()
                });
                return {
                    outputs: {},
                    trace: [],
                    success: false,
                    errors
                };
            }
            // Execute nodes in topological order
            const node_outputs = new Map();
            for (const node_id of execution_order) {
                const node = this.graph.nodes.get(node_id);
                if (!node) {
                    errors.push({
                        type: ErrorType.NODE_FAILURE,
                        message: `Node ${node_id} not found in graph`,
                        node_id,
                        timestamp: new Date().toISOString()
                    });
                    continue;
                }
                try {
                    // Prepare inputs for this node
                    const node_inputs = this.prepare_node_inputs(node_id, inputs, node_outputs);
                    // Execute the node
                    const step_number = this.recorder.length;
                    const start_time = new Date().toISOString();
                    const result = await node.transform(node_inputs);
                    // Record the execution step
                    const trace_step = {
                        step: step_number,
                        node: node.id,
                        inputs: node_inputs,
                        outputs: result.outputs,
                        assumptions: result.assumptions,
                        confidence: result.confidence,
                        timestamp: start_time,
                        parent_steps: this.get_parent_steps(node_id, execution_order, step_number)
                    };
                    this.recorder.record(trace_step);
                    // Store outputs for dependent nodes
                    node_outputs.set(node_id, result.outputs);
                    // If this is an exit point, collect final outputs
                    if (this.graph.exit_points.includes(node_id)) {
                        Object.assign(outputs, result.outputs);
                    }
                }
                catch (error) {
                    errors.push({
                        type: ErrorType.NODE_FAILURE,
                        message: `Node ${node_id} failed: ${error instanceof Error ? error.message : String(error)}`,
                        node_id,
                        step: this.recorder.length,
                        timestamp: new Date().toISOString()
                    });
                }
            }
            return {
                outputs,
                trace: this.recorder.get_trace(),
                success: errors.length === 0,
                errors
            };
        }
        catch (error) {
            errors.push({
                type: ErrorType.CONSTRAINT_VIOLATION,
                message: `Execution failed: ${error instanceof Error ? error.message : String(error)}`,
                timestamp: new Date().toISOString()
            });
            return {
                outputs,
                trace: this.recorder.get_trace(),
                success: false,
                errors
            };
        }
    }
    /**
     * Replay execution from a saved trace
     */
    async replay(trace) {
        // For Phase I, replay is simplified - we just validate the trace
        // In future phases, this would actually re-execute with the same inputs
        const recorder = new TraceRecorder();
        for (const step of trace) {
            recorder.record(step);
        }
        const validation = recorder.validate_trace();
        return {
            outputs: trace.length > 0 ? trace[trace.length - 1].outputs : {},
            trace,
            success: validation.valid,
            errors: validation.errors.map(error => ({
                type: ErrorType.VALIDATION_FAILURE,
                message: error,
                timestamp: new Date().toISOString()
            }))
        };
    }
    /**
     * Perform topological sort to determine execution order
     * Returns nodes in the order they should be executed (dependencies first)
     */
    topological_sort() {
        const visited = new Set();
        const visiting = new Set();
        const order = [];
        const visit = (node_id) => {
            if (visited.has(node_id))
                return true;
            if (visiting.has(node_id))
                return false; // Cycle detected
            visiting.add(node_id);
            // Visit all dependencies first (nodes that this node depends on)
            for (const edge of this.graph.edges) {
                if (edge.to === node_id) {
                    if (!visit(edge.from)) {
                        return false; // Cycle in dependency
                    }
                }
            }
            visiting.delete(node_id);
            visited.add(node_id);
            order.push(node_id); // Add to end after dependencies
            return true;
        };
        // Start from all nodes (not just entry points, to ensure we get everything)
        for (const node_id of this.graph.nodes.keys()) {
            if (!visited.has(node_id)) {
                if (!visit(node_id)) {
                    return null; // Cycle detected
                }
            }
        }
        return order;
    }
    /**
     * Prepare inputs for a specific node based on graph structure
     * Each node receives all data that has been produced by previous nodes in the execution
     */
    prepare_node_inputs(node_id, global_inputs, node_outputs) {
        const inputs = {};
        // If this is an entry point, it gets the global inputs
        if (this.graph.entry_points.includes(node_id)) {
            Object.assign(inputs, global_inputs);
        }
        // Get outputs from ALL previous nodes (accumulate data flow)
        for (const [prev_node_id, outputs] of node_outputs) {
            if (prev_node_id !== node_id) { // Don't include our own outputs
                Object.assign(inputs, outputs);
            }
        }
        return inputs;
    }
    /**
     * Get parent step numbers for a node
     */
    get_parent_steps(node_id, execution_order, current_step) {
        const parent_steps = [];
        // Find all nodes that have edges to this node
        for (const edge of this.graph.edges) {
            if (edge.to === node_id) {
                const parent_index = execution_order.indexOf(edge.from);
                if (parent_index >= 0 && parent_index < current_step) {
                    parent_steps.push(parent_index);
                }
            }
        }
        return parent_steps;
    }
}
//# sourceMappingURL=executor.js.map