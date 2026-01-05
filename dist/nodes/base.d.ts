import { Node, NodeOutput } from '../types/index.js';
/**
 * Base class for all nodes providing common functionality
 */
export declare abstract class BaseNode implements Node {
    id: string;
    version: string;
    input_schema: any;
    output_schema: any;
    constructor(id: string, version: string, input_schema: any, output_schema: any);
    abstract transform(inputs: Record<string, any>): Promise<NodeOutput>;
}
/**
 * Identity node that passes inputs through unchanged
 * Used for testing and graph structure
 */
export declare class IdentityNode extends BaseNode {
    constructor(id?: string);
    transform(inputs: Record<string, any>): Promise<NodeOutput>;
}
/**
 * Input processing node that extracts nested values
 * Used at graph entry points to unwrap input data
 */
export declare class InputNode extends BaseNode {
    constructor(id?: string);
    transform(inputs: Record<string, any>): Promise<NodeOutput>;
}
/**
 * Output processing node that wraps results
 * Used at graph exit points to wrap output data
 */
export declare class OutputNode extends BaseNode {
    constructor(id?: string);
    transform(inputs: Record<string, any>): Promise<NodeOutput>;
}
/**
 * Simple arithmetic node for testing deterministic behavior
 */
export declare class ArithmeticNode extends BaseNode {
    private operation;
    constructor(id?: string, operation?: 'add' | 'multiply');
    transform(inputs: Record<string, any>): Promise<NodeOutput>;
}
/**
 * Node that multiplies a value by a constant
 */
export declare class ConstantMultiplierNode extends BaseNode {
    private multiplier;
    constructor(id?: string, multiplier?: number);
    transform(inputs: Record<string, any>): Promise<NodeOutput>;
}
