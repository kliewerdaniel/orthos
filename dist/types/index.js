// Core types for ORTHOS cognitive system
export var ErrorType;
(function (ErrorType) {
    ErrorType["NODE_FAILURE"] = "node_failure";
    ErrorType["VALIDATION_FAILURE"] = "validation_failure";
    ErrorType["GRAPH_CYCLE"] = "graph_cycle";
    ErrorType["CONSTRAINT_VIOLATION"] = "constraint_violation";
})(ErrorType || (ErrorType = {}));
export var ReorganizationType;
(function (ReorganizationType) {
    ReorganizationType["DISABLE_NODE"] = "disable_node";
    ReorganizationType["ENABLE_NODE"] = "enable_node";
    ReorganizationType["PRUNE_EDGE"] = "prune_edge";
    ReorganizationType["ADD_EDGE"] = "add_edge";
    ReorganizationType["ADJUST_CONFIDENCE_THRESHOLD"] = "adjust_confidence_threshold";
    ReorganizationType["REDUCE_ABSTRACTION_LEVEL"] = "reduce_abstraction_level";
    ReorganizationType["RESET_TRACE"] = "reset_trace";
})(ReorganizationType || (ReorganizationType = {}));
export var ReorganizationRisk;
(function (ReorganizationRisk) {
    ReorganizationRisk["LOW"] = "low";
    ReorganizationRisk["MEDIUM"] = "medium";
    ReorganizationRisk["HIGH"] = "high";
    ReorganizationRisk["CRITICAL"] = "critical"; // System reset
})(ReorganizationRisk || (ReorganizationRisk = {}));
export var ValidationStrategy;
(function (ValidationStrategy) {
    ValidationStrategy["CONSERVATIVE"] = "conservative";
    ValidationStrategy["BALANCED"] = "balanced";
    ValidationStrategy["LIBERAL"] = "liberal";
    ValidationStrategy["PARANOID"] = "paranoid"; // Maximum validation rigor
})(ValidationStrategy || (ValidationStrategy = {}));
export var ConstraintEnforcement;
(function (ConstraintEnforcement) {
    ConstraintEnforcement["HARD"] = "hard";
    ConstraintEnforcement["SOFT"] = "soft";
    ConstraintEnforcement["GUIDANCE"] = "guidance"; // Suggestion only
})(ConstraintEnforcement || (ConstraintEnforcement = {}));
//# sourceMappingURL=index.js.map