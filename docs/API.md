# ORTHOS API Reference

## Core Types

### CognitiveTraceObject (CTO)

The fundamental unit of execution and traceability.

```typescript
interface CognitiveTraceObject {
  step: number;
  node: string; // Node identifier (e.g., "semantic_compression.v1")
  inputs: Record<string, any>;
  outputs: Record<string, any>;
  assumptions: string[];
  confidence: number; // 0.0 to 1.0
  timestamp: string; // ISO 8601
  parent_steps: number[];
}
```

### Node Interface

Epistemic operators that transform inputs within constraints.

```typescript
interface Node {
  id: string;
  version: string;
  input_schema: Schema;
  output_schema: Schema;
  transform(inputs: Record<string, any>): Promise<NodeOutput>;
}

interface NodeOutput {
  outputs: Record<string, any>;
  assumptions: string[];
  confidence: number;
}
```

### Claim Object

Structured wrapper for LLM outputs requiring validation.

```typescript
interface Claim {
  claim: string;
  origin: string; // LLM model identifier
  confidence_estimate: number; // 0.0 to 1.0
  requires_validation: boolean;
  generated_at: string;
  context_hash: string; // For reproducibility
}
```

### Cognitive Graph

Directed graph defining execution topology.

```typescript
interface CognitiveGraph {
  nodes: Map<string, Node>;
  edges: Edge[];
  entry_points: string[]; // Node IDs that can start execution
  exit_points: string[]; // Node IDs that can end execution
}

interface Edge {
  from: string;
  to: string;
  condition?: string; // Optional conditional execution
}
```

## Built-in Nodes

### IdentityNode

Passes inputs through unchanged. Useful for testing and graph structure.

```typescript
class IdentityNode extends BaseNode {
  constructor(id?: string);
  transform(inputs: Record<string, any>): Promise<NodeOutput>;
}
```

### InputNode

Extracts nested values from inputs. Used at graph entry points.

```typescript
class InputNode extends BaseNode {
  constructor(id?: string);
  transform(inputs: Record<string, any>): Promise<NodeOutput>;
}
```

### OutputNode

Wraps results in a value property. Used at graph exit points.

```typescript
class OutputNode extends BaseNode {
  constructor(id?: string);
  transform(inputs: Record<string, any>): Promise<NodeOutput>;
}
```

### ArithmeticNode

Performs basic arithmetic operations.

```typescript
class ArithmeticNode extends BaseNode {
  constructor(id?: string, operation?: 'add' | 'multiply');
  transform(inputs: Record<string, any>): Promise<NodeOutput>;
}
```

### ConstantMultiplierNode

Multiplies a result value by a constant.

```typescript
class ConstantMultiplierNode extends BaseNode {
  constructor(id?: string, multiplier?: number);
  transform(inputs: Record<string, any>): Promise<NodeOutput>;
}
```

## Execution Engine

### DeterministicExecutor

Core execution engine ensuring deterministic, replayable runs.

```typescript
class DeterministicExecutor {
  constructor(graph: CognitiveGraph);

  async execute(
    inputs: Record<string, any>
  ): Promise<ExecutionResult>;

  async replay(trace: CognitiveTraceObject[]): Promise<ExecutionResult>;
}

interface ExecutionResult {
  outputs: Record<string, any>;
  trace: CognitiveTraceObject[];
  success: boolean;
  errors: ExecutionError[];
}
```

### TraceRecorder

Records all execution steps for replayability and analysis.

```typescript
class TraceRecorder {
  record(step: CognitiveTraceObject): void;
  get_trace(): CognitiveTraceObject[];
  clear(): void;
  get length(): number;
  get_step(index: number): CognitiveTraceObject | undefined;
  find_steps_by_node(node_id: string): CognitiveTraceObject[];
  get_last_step(): CognitiveTraceObject | undefined;
  validate_trace(): { valid: boolean; errors: string[] };
  save_to_file(path: string): Promise<void>;
  load_from_file(path: string): Promise<CognitiveTraceObject[]>;
}
```

## Validation System

### Validator Nodes

Specialized nodes for claim validation.

#### ConsistencyValidator

```typescript
class ConsistencyValidator extends Node {
  // Checks logical consistency across claims
  transform(inputs: { claims: Claim[] }): Promise<NodeOutput>;
}
```

#### RedundancyValidator

```typescript
class RedundancyValidator extends Node {
  // Detects redundant or duplicate information
  transform(inputs: { claims: Claim[] }): Promise<NodeOutput>;
}
```

#### ContradictionValidator

```typescript
class ContradictionValidator extends Node {
  // Identifies contradictory claims
  transform(inputs: { claims: Claim[] }): Promise<NodeOutput>;
}
```

## Reorganization Engine

### CognitiveReorganizationEngine (CRE)

Monitors stress and triggers structural changes.

```typescript
class CognitiveReorganizationEngine {
  constructor(thresholds: StressThresholds);

  analyze_trace(trace: CognitiveTraceObject[]): StressMetrics;

  should_reorganize(metrics: StressMetrics): boolean;

  reorganize(graph: CognitiveGraph, metrics: StressMetrics): CognitiveGraph;
}

interface StressThresholds {
  contradiction_density: number;
  failed_validation_rate: number;
  trace_entropy_threshold: number;
  correction_loop_threshold: number;
}

interface StressMetrics {
  contradiction_density: number;
  failed_validations: number;
  trace_entropy: number;
  correction_loops: number;
}
```

## Persona System

### Persona

Constraint definitions, not generative profiles.

```typescript
interface Persona {
  id: string;
  name: string;
  constraints: PersonaConstraints;
}

interface PersonaConstraints {
  max_abstraction_level: number; // 1-10 scale
  ambiguity_tolerance: number; // 0.0-1.0
  validation_strategy: ValidationStrategy;
  compression_ratio: number; // 0.1-1.0
}

enum ValidationStrategy {
  STRICT = 'strict',
  CONSERVATIVE = 'conservative',
  LIBERAL = 'liberal'
}
```

### PersonaLens

Applies persona constraints to graph execution.

```typescript
class PersonaLens {
  constructor(persona: Persona);

  filter_graph(graph: CognitiveGraph): CognitiveGraph;

  adjust_confidence_thresholds(graph: CognitiveGraph): CognitiveGraph;
}
```

## Utility Functions

### Trace Analysis

```typescript
function calculate_trace_entropy(trace: CognitiveTraceObject[]): number;

function detect_correction_loops(trace: CognitiveTraceObject[]): number;

function extract_contradictions(trace: CognitiveTraceObject[]): Contradiction[];
```

### Graph Operations

```typescript
function topological_sort(graph: CognitiveGraph): string[];

function validate_graph(graph: CognitiveGraph): ValidationResult;

function prune_paths(graph: CognitiveGraph, inactive_nodes: string[]): CognitiveGraph;
```

## Error Handling

### ExecutionError

```typescript
interface ExecutionError {
  type: ErrorType;
  message: string;
  step?: number;
  node_id?: string;
  timestamp: string;
}

enum ErrorType {
  NODE_FAILURE = 'node_failure',
  VALIDATION_FAILURE = 'validation_failure',
  GRAPH_CYCLE = 'graph_cycle',
  CONSTRAINT_VIOLATION = 'constraint_violation'
}
```

## Configuration

### SystemConfig

Global system configuration.

```typescript
interface SystemConfig {
  determinism_required: boolean; // Always true in production
  max_trace_length: number;
  reorganization_enabled: boolean;
  default_persona?: string;
  trace_storage_path?: string;
}
```

## Usage Examples

### Basic Graph Execution

```typescript
import {
  CognitiveGraph,
  DeterministicExecutor,
  InputNode,
  ArithmeticNode,
  ConstantMultiplierNode,
  OutputNode
} from 'orthos';

// Create a simple arithmetic graph: input -> add -> multiply by 2 -> output
const graph: CognitiveGraph = {
  nodes: new Map([
    ['input', new InputNode('input.v1')],
    ['add', new ArithmeticNode('add.v1', 'add')],
    ['multiply', new ConstantMultiplierNode('multiply.v1', 2)],
    ['output', new OutputNode('output.v1')]
  ]),
  edges: [
    { from: 'input', to: 'add' },
    { from: 'add', to: 'multiply' },
    { from: 'multiply', to: 'output' }
  ],
  entry_points: ['input'],
  exit_points: ['output']
};

const executor = new DeterministicExecutor(graph);

// Execute with inputs
const result = await executor.execute({
  value: { a: 3, b: 2 } // ((3+2)*2) = 10
});

console.log(result.outputs); // { value: { a: 3, b: 2, result: 10 } }
console.log(result.trace); // Full execution trace
```

### With Persona Constraints

```typescript
const persona = loadPersona('conservative_analyst');
const lens = new PersonaLens(persona);
const constrained_graph = lens.filter_graph(original_graph);

const result = await executor.execute(inputs, constrained_graph);
```

### Trace Replay

```typescript
const recorder = new TraceRecorder();
const trace = recorder.load_from_file('execution_trace.json');

const replay_result = await executor.replay(trace);
// Should produce identical outputs
```

## Performance Considerations

- Graph execution is O(nodes + edges)
- Trace storage scales with execution steps
- Reorganization is O(nodes²) - use sparingly
- Memory usage proportional to active trace length

## Security Notes

- All inputs are validated against schemas
- LLM outputs never executed directly
- Traces provide complete audit trail
- No external network calls in kernel mode