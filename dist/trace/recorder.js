import { promises as fs } from 'fs';
import path from 'path';
/**
 * Records and manages execution traces for replayability and analysis
 */
export class TraceRecorder {
    trace = [];
    /**
     * Record a single execution step
     */
    record(step) {
        this.trace.push(step);
    }
    /**
     * Get the current trace
     */
    get_trace() {
        return [...this.trace];
    }
    /**
     * Clear the current trace
     */
    clear() {
        this.trace = [];
    }
    /**
     * Get the length of the current trace
     */
    get length() {
        return this.trace.length;
    }
    /**
     * Save trace to a JSON file
     */
    async save_to_file(file_path) {
        const dir = path.dirname(file_path);
        await fs.mkdir(dir, { recursive: true });
        await fs.writeFile(file_path, JSON.stringify(this.trace, null, 2), 'utf-8');
    }
    /**
     * Load trace from a JSON file
     */
    async load_from_file(file_path) {
        const content = await fs.readFile(file_path, 'utf-8');
        const loaded_trace = JSON.parse(content);
        this.trace = loaded_trace;
        return loaded_trace;
    }
    /**
     * Get a specific step by index
     */
    get_step(index) {
        return this.trace[index];
    }
    /**
     * Find steps by node ID
     */
    find_steps_by_node(node_id) {
        return this.trace.filter(step => step.node === node_id);
    }
    /**
     * Get the last step in the trace
     */
    get_last_step() {
        return this.trace[this.trace.length - 1];
    }
    /**
     * Validate trace integrity
     * Checks that step numbers are sequential and parent relationships are valid
     */
    validate_trace() {
        const errors = [];
        if (this.trace.length === 0) {
            return { valid: true, errors: [] };
        }
        // Check step numbering
        const expected_steps = Array.from({ length: this.trace.length }, (_, i) => i);
        const actual_steps = this.trace.map(step => step.step).sort((a, b) => a - b);
        if (!expected_steps.every((expected, index) => expected === actual_steps[index])) {
            errors.push('Trace steps are not sequentially numbered');
        }
        // Check parent relationships
        for (const step of this.trace) {
            for (const parent_step of step.parent_steps) {
                if (parent_step >= step.step) {
                    errors.push(`Step ${step.step} has invalid parent step ${parent_step}`);
                }
                if (!this.trace.some(s => s.step === parent_step)) {
                    errors.push(`Step ${step.step} references non-existent parent step ${parent_step}`);
                }
            }
        }
        return {
            valid: errors.length === 0,
            errors
        };
    }
}
//# sourceMappingURL=recorder.js.map