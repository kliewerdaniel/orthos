// ORTHOS - Deterministic Cognitive Substrate
// Phase I: Deterministic Cognitive Kernel
// Phase II: Claim & Validation Layer
// Phase III: Reorganization Engine
// Phase IV: Persona as Constraint, Not Generator
export * from './types/index.js';
export * from './kernel/executor.js';
export * from './trace/recorder.js';
export * from './nodes/base.js';
export * from './claims/index.js';
export * from './validators/index.js';
export * from './llm/index.js';
export * from './metrics/index.js';
export * from './reorganization/index.js';
export * from './mutation/index.js';
export * from './personas/index.js';
export * from './lenses/index.js';
// Version info
export const VERSION = '0.4.0';
export const PHASE = 'IV';
// Re-export commonly used classes for convenience
export { DeterministicExecutor } from './kernel/executor.js';
export { TraceRecorder } from './trace/recorder.js';
export { IdentityNode, InputNode, OutputNode, ArithmeticNode, ConstantMultiplierNode } from './nodes/base.js';
export { OrthosClaim, ClaimUtils } from './claims/index.js';
export { ConsistencyValidator, RedundancyValidator, ContradictionValidator, ComprehensiveValidator } from './validators/index.js';
export { OrthosLLMClient, MockLLMProvider, LLMProviderFactory, LLMUtils } from './llm/index.js';
export { StressMetricsAnalyzer, MetricsUtils } from './metrics/index.js';
export { CognitiveReorganizationEngine } from './reorganization/index.js';
export { GraphMutationEngine, GraphAnalysisUtils } from './mutation/index.js';
export { OrthosPersonaRegistry, PersonaTemplates, PersonaUtils } from './personas/index.js';
export { OrthosPersonaLens, PersonaLensFactory, PersonaIntegrationUtils } from './lenses/index.js';
//# sourceMappingURL=index.js.map