# ORTHOS System Architecture

## Core Thesis

Intelligence is not generation. Intelligence is constraint satisfaction under irreversible time.

- LLMs generate. ORTHOS constrains.
- LLMs hallucinate. ORTHOS records.
- LLMs improvise. ORTHOS remembers causality.

## System Components

### 1. Cognitive Graph (Not a Workflow DAG)

At the heart of ORTHOS is a typed, directed cognitive graph:

- **Nodes**: Epistemic operators (not "agents")
- **Edges**: Information commitments (not messages)
- **Execution**: Topologically constrained
- **State Propagation**: Explicit and traceable

Each node answers exactly one question: "Given this input, what transformation am I permitted to make?"

#### Node Constraints
Nodes are forbidden from:
- Inventing new premises
- Mutating global state
- Acting asynchronously
- Hiding uncertainty

### 2. Trace System - The Primary Artifact

Every execution produces a **Cognitive Trace Object (CTO)**:

```json
{
  "step": 17,
  "node": "semantic_compression.v1",
  "inputs": {...},
  "outputs": {...},
  "assumptions": [...],
  "confidence": 0.62,
  "timestamp": "...",
  "parent_steps": [14, 15]
}
```

**Trace Validation Rules**:
- If it cannot be replayed → it is invalid
- If it cannot be contradicted → it is propaganda
- If it cannot be explained → it is noise

### 3. LLMs as Fallible Instruments

LLMs are never allowed to:
- Make decisions
- Define goals
- Finalize outputs
- Overwrite memory

LLMs may only serve as:
- Proposers
- Compressors
- Semantic projectors
- Hypothesis generators

Every LLM output is wrapped in a **Claim Object**:

```json
{
  "claim": "...",
  "origin": "qwen2.5-coder-32b",
  "confidence_estimate": 0.41,
  "requires_validation": true
}
```

Claims become beliefs only after validation through:
- Structural consistency
- Cross-node agreement
- Historical trace alignment

### 4. Cognitive Reorganization Engine (CRE)

The CRE monitors stress signals:
- Contradiction density
- Failed validations
- Trace entropy increase
- Repeated correction loops

When thresholds are crossed, ORTHOS triggers reorganization:
- Nodes are disabled
- Execution paths are pruned
- Abstraction levels are reduced
- Confidence requirements are raised

**Key Principle**: The system becomes simpler when it is failing.

## Data Flow Architecture

```
Input → Cognitive Graph → Epistemic Operators → Claim Objects → Validation → Trace → Reorganization (if needed)
```

## Execution Model

1. **Deterministic**: Same inputs always produce same outputs
2. **Replayable**: Every execution can be reproduced
3. **Constrained**: No autonomy, only permitted transformations
4. **Traceable**: Every decision has complete provenance

## System Invariants

- Nothing exists unless it can be traced
- Nothing persists unless it can be replayed
- Nothing is believed unless it can be contradicted
- Nothing is allowed unless it can be explained

## Anti-Patterns Avoided

- Linguistic fluency confused with cognition
- Non-deterministic behavior
- Non-replayable executions
- Epistemically unserious design
- Architecturally dishonest abstractions

## Design Philosophy

ORTHOS is about discipline, not brilliance. It survives pressure by becoming simpler, not by trying harder. This mirrors human cognitive reorganization under stress and trauma.