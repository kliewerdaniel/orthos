/**
 * Base class for all nodes providing common functionality
 */
export class BaseNode {
    id;
    version;
    input_schema;
    output_schema;
    constructor(id, version, input_schema, output_schema) {
        this.id = id;
        this.version = version;
        this.input_schema = input_schema;
        this.output_schema = output_schema;
    }
}
/**
 * Identity node that passes inputs through unchanged
 * Used for testing and graph structure
 */
export class IdentityNode extends BaseNode {
    constructor(id = 'identity.v1') {
        super(id, '1.0.0', {
            type: 'object',
            properties: {
                value: { type: 'any' }
            }
        }, {
            type: 'object',
            properties: {
                value: { type: 'any' }
            }
        });
    }
    async transform(inputs) {
        return {
            outputs: { value: inputs.value },
            assumptions: [],
            confidence: 1.0
        };
    }
}
/**
 * Input processing node that extracts nested values
 * Used at graph entry points to unwrap input data
 */
export class InputNode extends BaseNode {
    constructor(id = 'input.v1') {
        super(id, '1.0.0', {
            type: 'object',
            properties: {
                value: { type: 'any' }
            }
        }, {
            type: 'object' // Outputs the unwrapped value directly
        });
    }
    async transform(inputs) {
        // Pass through the nested value directly
        return {
            outputs: inputs.value || {},
            assumptions: [],
            confidence: 1.0
        };
    }
}
/**
 * Output processing node that wraps results
 * Used at graph exit points to wrap output data
 */
export class OutputNode extends BaseNode {
    constructor(id = 'output.v1') {
        super(id, '1.0.0', {
            type: 'object' // Accepts any input
        }, {
            type: 'object',
            properties: {
                value: { type: 'any' }
            }
        });
    }
    async transform(inputs) {
        // Wrap the input in a value property
        return {
            outputs: { value: inputs },
            assumptions: [],
            confidence: 1.0
        };
    }
}
/**
 * Simple arithmetic node for testing deterministic behavior
 */
export class ArithmeticNode extends BaseNode {
    operation;
    constructor(id = 'arithmetic.v1', operation = 'add') {
        super(id, '1.0.0', {
            type: 'object',
            properties: {
                a: { type: 'number' },
                b: { type: 'number' }
            },
            required: ['a', 'b']
        }, {
            type: 'object',
            properties: {
                result: { type: 'number' }
            },
            required: ['result']
        });
        this.operation = operation;
    }
    async transform(inputs) {
        const { a, b } = inputs;
        const result = this.operation === 'add' ? a + b : a * b;
        return {
            outputs: { result },
            assumptions: [`Arithmetic operation: ${a} ${this.operation === 'add' ? '+' : '*'} ${b} = ${result}`],
            confidence: 1.0
        };
    }
}
/**
 * Node that multiplies a value by a constant
 */
export class ConstantMultiplierNode extends BaseNode {
    multiplier;
    constructor(id = 'constant_multiplier.v1', multiplier = 2) {
        super(id, '1.0.0', {
            type: 'object',
            properties: {
                result: { type: 'number' }
            },
            required: ['result']
        }, {
            type: 'object',
            properties: {
                result: { type: 'number' }
            },
            required: ['result']
        });
        this.multiplier = multiplier;
    }
    async transform(inputs) {
        const { result: inputResult } = inputs;
        const result = inputResult * this.multiplier;
        return {
            outputs: { result },
            assumptions: [`Multiplied ${inputResult} by ${this.multiplier} = ${result}`],
            confidence: 1.0
        };
    }
}
//# sourceMappingURL=base.js.map