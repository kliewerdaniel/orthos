export interface Schema {
    type: string;
    properties?: Record<string, any>;
    required?: string[];
    [key: string]: any;
}
export interface CognitiveTraceObject {
    step: number;
    node: string;
    inputs: Record<string, any>;
    outputs: Record<string, any>;
    assumptions: string[];
    confidence: number;
    timestamp: string;
    parent_steps: number[];
}
export interface Node {
    id: string;
    version: string;
    input_schema: Schema;
    output_schema: Schema;
    transform(inputs: Record<string, any>): Promise<NodeOutput>;
}
export interface NodeOutput {
    outputs: Record<string, any>;
    assumptions: string[];
    confidence: number;
}
export interface CognitiveGraph {
    nodes: Map<string, Node>;
    edges: Edge[];
    entry_points: string[];
    exit_points: string[];
}
export interface Edge {
    from: string;
    to: string;
    condition?: string;
}
export interface ExecutionResult {
    outputs: Record<string, any>;
    trace: CognitiveTraceObject[];
    success: boolean;
    errors: ExecutionError[];
}
export interface ExecutionError {
    type: ErrorType;
    message: string;
    step?: number;
    node_id?: string;
    timestamp: string;
}
export declare enum ErrorType {
    NODE_FAILURE = "node_failure",
    VALIDATION_FAILURE = "validation_failure",
    GRAPH_CYCLE = "graph_cycle",
    CONSTRAINT_VIOLATION = "constraint_violation"
}
export interface SystemConfig {
    determinism_required: boolean;
    max_trace_length: number;
    reorganization_enabled: boolean;
    default_persona?: string;
    trace_storage_path?: string;
}
export interface Claim {
    id: string;
    content: string;
    origin: string;
    confidence_estimate: number;
    generated_at: string;
    context_hash: string;
    requires_validation: boolean;
    validation_results?: ClaimValidationResult[];
    addValidationResult(result: ClaimValidationResult): void;
    getOverallConfidence(): number;
    passesValidation(): boolean;
    getValidationMetrics(): ValidationMetrics;
    finalize(): void;
}
export interface ClaimValidationResult {
    validator_id: string;
    validator_version: string;
    passed: boolean;
    confidence_impact: number;
    details: string;
    timestamp: string;
}
export interface LLMRequest {
    prompt: string;
    context?: Record<string, any>;
    temperature?: number;
    max_tokens?: number;
    model?: string;
}
export interface LLMResponse {
    content: string;
    model: string;
    usage?: {
        prompt_tokens: number;
        completion_tokens: number;
        total_tokens: number;
    };
    finish_reason?: string;
    timestamp: string;
}
export interface ValidationMetrics {
    consistency_score: number;
    redundancy_score: number;
    contradiction_score: number;
    overall_confidence: number;
}
export interface Contradiction {
    claim1_id: string;
    claim2_id: string;
    description: string;
    severity: number;
    evidence: string[];
}
export interface StressThresholds {
    contradiction_density: number;
    failed_validation_rate: number;
    trace_entropy_threshold: number;
    correction_loop_threshold: number;
    max_trace_length: number;
    min_confidence_threshold: number;
}
export interface StressMetrics {
    contradiction_density: number;
    failed_validations: number;
    trace_entropy: number;
    correction_loops: number;
    average_confidence: number;
    trace_length: number;
    timestamp: string;
}
export interface ReorganizationAction {
    type: ReorganizationType;
    target: string;
    reason: string;
    expected_impact: number;
    timestamp: string;
}
export declare enum ReorganizationType {
    DISABLE_NODE = "disable_node",
    ENABLE_NODE = "enable_node",
    PRUNE_EDGE = "prune_edge",
    ADD_EDGE = "add_edge",
    ADJUST_CONFIDENCE_THRESHOLD = "adjust_confidence_threshold",
    REDUCE_ABSTRACTION_LEVEL = "reduce_abstraction_level",
    RESET_TRACE = "reset_trace"
}
export interface ReorganizationPlan {
    actions: ReorganizationAction[];
    expected_stress_reduction: number;
    risk_level: ReorganizationRisk;
    reasoning: string[];
}
export declare enum ReorganizationRisk {
    LOW = "low",// Simple adjustments
    MEDIUM = "medium",// Structural changes
    HIGH = "high",// Major topology changes
    CRITICAL = "critical"
}
export interface TraceAnalysis {
    entropy: number;
    correction_loops: CorrectionLoop[];
    validation_failures: ValidationFailure[];
    confidence_distribution: ConfidenceStats;
    temporal_patterns: TemporalPattern[];
}
export interface CorrectionLoop {
    start_step: number;
    end_step: number;
    pattern: string;
    severity: number;
}
export interface ValidationFailure {
    step: number;
    node_id: string;
    failure_type: string;
    impact: number;
}
export interface ConfidenceStats {
    mean: number;
    median: number;
    std_dev: number;
    min: number;
    max: number;
    distribution: Record<string, number>;
}
export interface TemporalPattern {
    pattern_type: string;
    frequency: number;
    trend: 'increasing' | 'decreasing' | 'stable' | 'cyclic';
    significance: number;
}
export interface GraphMutation {
    original_graph: CognitiveGraph;
    mutated_graph: CognitiveGraph;
    mutations: GraphMutationOperation[];
    reasoning: string;
    risk_assessment: ReorganizationRisk;
}
export interface GraphMutationOperation {
    operation: 'add_node' | 'remove_node' | 'add_edge' | 'remove_edge' | 'modify_node';
    target: string;
    details: Record<string, any>;
    reversible: boolean;
}
export interface Persona {
    id: string;
    name: string;
    description: string;
    constraints: PersonaConstraints;
    local_inference_only: boolean;
    created_at: string;
    version: string;
}
export interface PersonaConstraints {
    max_abstraction_level: number;
    min_abstraction_level: number;
    ambiguity_tolerance: number;
    require_evidence_threshold: number;
    preferred_validation_strategy: ValidationStrategy;
    validation_rigor: number;
    max_local_context_size: number;
    require_traceability: boolean;
    prohibit_external_calls: boolean;
    compression_ratio: number;
    preferred_complexity: number;
    prohibited_topics: string[];
    required_safety_checks: string[];
    max_execution_time: number;
    max_memory_usage: number;
    concurrency_limit: number;
}
export declare enum ValidationStrategy {
    CONSERVATIVE = "conservative",// Strict validation, prefer false negatives
    BALANCED = "balanced",// Standard validation approach
    LIBERAL = "liberal",// Permissive validation, prefer false positives
    PARANOID = "paranoid"
}
export interface PersonaApplication {
    persona_id: string;
    applied_constraints: AppliedConstraint[];
    local_inference_verified: boolean;
    timestamp: string;
}
export interface AppliedConstraint {
    constraint_type: string;
    original_value: any;
    constrained_value: any;
    reasoning: string;
    enforcement_level: ConstraintEnforcement;
}
export declare enum ConstraintEnforcement {
    HARD = "hard",// Absolutely cannot violate
    SOFT = "soft",// Can violate with penalty
    GUIDANCE = "guidance"
}
export interface PersonaLens {
    persona: Persona;
    filterGraph(graph: CognitiveGraph): CognitiveGraph;
    filterInputs(inputs: Record<string, any>): Record<string, any>;
    filterOutputs(outputs: Record<string, any>): Record<string, any>;
    validateExecution(trace: CognitiveTraceObject[]): PersonaValidationResult;
    isOperationAllowed(operation: string, context: Record<string, any>): boolean;
    getConstraintStatus(): ConstraintStatus[];
}
export interface PersonaValidationResult {
    compliant: boolean;
    violations: ConstraintViolation[];
    local_inference_maintained: boolean;
    applied_constraints: AppliedConstraint[];
}
export interface ConstraintViolation {
    constraint: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    description: string;
    evidence: string[];
    timestamp: string;
}
export interface ConstraintStatus {
    constraint: string;
    current_value: any;
    limit_value: any;
    status: 'within_limits' | 'approaching_limit' | 'exceeded_limit';
    enforcement: ConstraintEnforcement;
}
export interface LocalInferenceConstraint {
    constraint_id: string;
    description: string;
    check_function: (context: Record<string, any>) => boolean;
    enforcement_level: ConstraintEnforcement;
    error_message: string;
}
export interface PersonaRegistry {
    personas: Map<string, Persona>;
    active_persona?: string;
    registerPersona(persona: Persona): void;
    getPersona(id: string): Persona | undefined;
    setActivePersona(id: string): void;
    listPersonas(): Persona[];
    validatePersonaConstraints(persona: Persona): boolean;
}
