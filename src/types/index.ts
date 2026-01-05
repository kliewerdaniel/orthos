// Core types for ORTHOS cognitive system

export interface Schema {
  type: string;
  properties?: Record<string, any>;
  required?: string[];
  [key: string]: any;
}

export interface CognitiveTraceObject {
  step: number;
  node: string; // Node identifier (e.g., "semantic_compression.v1")
  inputs: Record<string, any>;
  outputs: Record<string, any>;
  assumptions: string[];
  confidence: number; // 0.0 to 1.0
  timestamp: string; // ISO 8601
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
  entry_points: string[]; // Node IDs that can start execution
  exit_points: string[]; // Node IDs that can end execution
}

export interface Edge {
  from: string;
  to: string;
  condition?: string; // Optional conditional execution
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

export enum ErrorType {
  NODE_FAILURE = 'node_failure',
  VALIDATION_FAILURE = 'validation_failure',
  GRAPH_CYCLE = 'graph_cycle',
  CONSTRAINT_VIOLATION = 'constraint_violation'
}

export interface SystemConfig {
  determinism_required: boolean; // Always true in production
  max_trace_length: number;
  reorganization_enabled: boolean;
  default_persona?: string;
  trace_storage_path?: string;
}

// Phase II: Claim & Validation Layer

export interface Claim {
  id: string;
  content: string;
  origin: string; // LLM model identifier
  confidence_estimate: number; // 0.0 to 1.0 - structural metric, not "reward model"
  generated_at: string; // ISO 8601
  context_hash: string; // For reproducibility
  requires_validation: boolean;
  validation_results?: ClaimValidationResult[];

  // Methods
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
  confidence_impact: number; // How this validation affects overall claim confidence (-1.0 to 1.0)
  details: string;
  timestamp: string;
}

export interface LLMRequest {
  prompt: string;
  context?: Record<string, any>;
  temperature?: number; // 0.0 = deterministic, 1.0 = creative (but we constrain this)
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
  consistency_score: number; // 0.0 to 1.0
  redundancy_score: number; // 0.0 to 1.0 (higher = more redundant)
  contradiction_score: number; // 0.0 to 1.0 (higher = more contradictory)
  overall_confidence: number; // 0.0 to 1.0
}

export interface Contradiction {
  claim1_id: string;
  claim2_id: string;
  description: string;
  severity: number; // 0.0 to 1.0
  evidence: string[];
}

// Phase III: Reorganization Engine

export interface StressThresholds {
  contradiction_density: number; // 0.0 to 1.0 - max acceptable contradiction rate
  failed_validation_rate: number; // 0.0 to 1.0 - max acceptable validation failure rate
  trace_entropy_threshold: number; // 0.0 to 1.0 - max acceptable entropy increase
  correction_loop_threshold: number; // 0.0 to 1.0 - max acceptable correction loop rate
  max_trace_length: number; // Maximum steps before reorganization trigger
  min_confidence_threshold: number; // 0.0 to 1.0 - minimum confidence before reorganization
}

export interface StressMetrics {
  contradiction_density: number; // Current contradiction rate
  failed_validations: number; // Current validation failure rate
  trace_entropy: number; // Current entropy level
  correction_loops: number; // Current correction loop count
  average_confidence: number; // Average claim confidence
  trace_length: number; // Current trace length
  timestamp: string; // When metrics were calculated
}

export interface ReorganizationAction {
  type: ReorganizationType;
  target: string; // Node ID or edge identifier
  reason: string; // Why this action was taken
  expected_impact: number; // Expected improvement in stress metrics
  timestamp: string;
}

export enum ReorganizationType {
  DISABLE_NODE = 'disable_node',
  ENABLE_NODE = 'enable_node',
  PRUNE_EDGE = 'prune_edge',
  ADD_EDGE = 'add_edge',
  ADJUST_CONFIDENCE_THRESHOLD = 'adjust_confidence_threshold',
  REDUCE_ABSTRACTION_LEVEL = 'reduce_abstraction_level',
  RESET_TRACE = 'reset_trace'
}

export interface ReorganizationPlan {
  actions: ReorganizationAction[];
  expected_stress_reduction: number; // Expected overall stress reduction
  risk_level: ReorganizationRisk; // How risky this reorganization is
  reasoning: string[]; // Step-by-step reasoning for the plan
}

export enum ReorganizationRisk {
  LOW = 'low', // Simple adjustments
  MEDIUM = 'medium', // Structural changes
  HIGH = 'high', // Major topology changes
  CRITICAL = 'critical' // System reset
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
  pattern: string; // Description of the loop
  severity: number; // 0.0 to 1.0
}

export interface ValidationFailure {
  step: number;
  node_id: string;
  failure_type: string;
  impact: number; // How much it affected confidence
}

export interface ConfidenceStats {
  mean: number;
  median: number;
  std_dev: number;
  min: number;
  max: number;
  distribution: Record<string, number>; // Confidence ranges and counts
}

export interface TemporalPattern {
  pattern_type: string;
  frequency: number;
  trend: 'increasing' | 'decreasing' | 'stable' | 'cyclic';
  significance: number; // 0.0 to 1.0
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

// Phase IV: Persona as Constraint, Not Generator

export interface Persona {
  id: string;
  name: string;
  description: string;
  constraints: PersonaConstraints;
  local_inference_only: boolean; // Enforce that all inference happens locally
  created_at: string;
  version: string;
}

export interface PersonaConstraints {
  // Abstraction boundaries
  max_abstraction_level: number; // 1-10 scale - how abstract reasoning can be
  min_abstraction_level: number; // 1-10 scale - minimum concreteness required

  // Ambiguity tolerance
  ambiguity_tolerance: number; // 0.0-1.0 - how much uncertainty is acceptable
  require_evidence_threshold: number; // 0.0-1.0 - confidence required before action

  // Validation preferences
  preferred_validation_strategy: ValidationStrategy;
  validation_rigor: number; // 0.0-1.0 - how strict validation should be

  // Local inference constraints
  max_local_context_size: number; // Maximum local context to consider
  require_traceability: boolean; // Must all operations be traceable
  prohibit_external_calls: boolean; // Absolutely no external API calls

  // Linguistic compression
  compression_ratio: number; // 0.1-1.0 - how concise communication should be
  preferred_complexity: number; // 0.0-1.0 - complexity level for outputs

  // Ethical boundaries
  prohibited_topics: string[]; // Topics that cannot be engaged with
  required_safety_checks: string[]; // Safety validations that must pass

  // Operational constraints
  max_execution_time: number; // Maximum time for operations (ms)
  max_memory_usage: number; // Maximum memory footprint
  concurrency_limit: number; // Maximum concurrent operations
}

export enum ValidationStrategy {
  CONSERVATIVE = 'conservative', // Strict validation, prefer false negatives
  BALANCED = 'balanced', // Standard validation approach
  LIBERAL = 'liberal', // Permissive validation, prefer false positives
  PARANOID = 'paranoid' // Maximum validation rigor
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

export enum ConstraintEnforcement {
  HARD = 'hard', // Absolutely cannot violate
  SOFT = 'soft', // Can violate with penalty
  GUIDANCE = 'guidance' // Suggestion only
}

export interface PersonaLens {
  persona: Persona;

  // Apply persona constraints to a cognitive graph
  filterGraph(graph: CognitiveGraph): CognitiveGraph;

  // Apply persona constraints to execution inputs
  filterInputs(inputs: Record<string, any>): Record<string, any>;

  // Apply persona constraints to execution outputs
  filterOutputs(outputs: Record<string, any>): Record<string, any>;

  // Validate that execution stayed within persona bounds
  validateExecution(trace: CognitiveTraceObject[]): PersonaValidationResult;

  // Check if operation is allowed under persona constraints
  isOperationAllowed(operation: string, context: Record<string, any>): boolean;

  // Get current constraint status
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