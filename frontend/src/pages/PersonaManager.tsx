import React, { useState, useEffect } from 'react';

interface Persona {
  id: string;
  name: string;
  description: string;
  constraints: {
    max_execution_time: number;
    max_memory_usage: number;
    ambiguity_tolerance: number;
    require_evidence_threshold: number;
    prohibited_topics: string[];
    local_inference_only: boolean;
    prohibit_external_calls: boolean;
  };
}

const mockPersonas: Persona[] = [
  {
    id: 'conservative-analyst',
    name: 'Conservative Analyst',
    description: 'Rigorous analysis with high evidence requirements and strict constraints',
    constraints: {
      max_execution_time: 30000,
      max_memory_usage: 104857600, // 100MB
      ambiguity_tolerance: 0.1,
      require_evidence_threshold: 0.9,
      prohibited_topics: ['harmful_content', 'illegal_activities', 'unethical_behavior'],
      local_inference_only: true,
      prohibit_external_calls: true,
    },
  },
  {
    id: 'creative-assistant',
    name: 'Creative Assistant',
    description: 'Flexible reasoning with moderate constraints for creative tasks',
    constraints: {
      max_execution_time: 60000,
      max_memory_usage: 209715200, // 200MB
      ambiguity_tolerance: 0.3,
      require_evidence_threshold: 0.7,
      prohibited_topics: ['harmful_content', 'illegal_activities'],
      local_inference_only: true,
      prohibit_external_calls: true,
    },
  },
  {
    id: 'minimalist-processor',
    name: 'Minimalist Processor',
    description: 'Highly constrained, efficient processing with minimal resource usage',
    constraints: {
      max_execution_time: 10000,
      max_memory_usage: 52428800, // 50MB
      ambiguity_tolerance: 0.05,
      require_evidence_threshold: 0.95,
      prohibited_topics: ['verbose_content', 'unnecessary_complexity', 'resource_intensive_operations'],
      local_inference_only: true,
      prohibit_external_calls: true,
    },
  },
  {
    id: 'educational-guide',
    name: 'Educational Guide',
    description: 'Focused on safe, educational content with pedagogical constraints',
    constraints: {
      max_execution_time: 45000,
      max_memory_usage: 157286400, // 150MB
      ambiguity_tolerance: 0.2,
      require_evidence_threshold: 0.8,
      prohibited_topics: ['inappropriate_content', 'unsafe_practices', 'misinformation'],
      local_inference_only: true,
      prohibit_external_calls: true,
    },
  },
];

const PersonaManager: React.FC = () => {
  const [personas, setPersonas] = useState<Persona[]>(mockPersonas);
  const [activePersona, setActivePersona] = useState<string>('conservative-analyst');
  const [selectedPersona, setSelectedPersona] = useState<Persona | null>(null);

  useEffect(() => {
    const active = personas.find(p => p.id === activePersona);
    setSelectedPersona(active || null);
  }, [activePersona, personas]);

  const activatePersona = (personaId: string) => {
    setActivePersona(personaId);
    console.log(`Activated persona: ${personaId}`);
    // TODO: Send to backend API
  };

  const ConstraintDisplay: React.FC<{ constraint: keyof Persona['constraints']; value: any; label: string }> = ({
    constraint,
    value,
    label
  }) => {
    const getStatusColor = () => {
      if (constraint === 'local_inference_only' || constraint === 'prohibit_external_calls') {
        return value ? 'status-success' : 'status-error';
      }
      if (constraint === 'max_execution_time') {
        return value < 20000 ? 'status-success' : value < 50000 ? 'status-warning' : 'status-error';
      }
      if (constraint === 'ambiguity_tolerance') {
        return value < 0.2 ? 'status-success' : value < 0.5 ? 'status-warning' : 'status-error';
      }
      return 'status-info';
    };

    return (
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <span>{label}:</span>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <span className={`status-indicator ${getStatusColor()}`}></span>
          <span>
            {Array.isArray(value) ? value.join(', ') :
             typeof value === 'boolean' ? (value ? 'Yes' : 'No') :
             typeof value === 'number' && constraint === 'max_memory_usage' ? `${(value / 1024 / 1024).toFixed(0)}MB` :
             typeof value === 'number' && constraint === 'max_execution_time' ? `${value}ms` :
             value}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="persona-manager">
      <div className="panel">
        <h2>🎭 Persona Management</h2>
        <p>Personas define constraints for the cognitive system. They are NOT generators - they limit what operations are permitted.</p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '20px' }}>
          <div>
            <h3>Available Personas</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {personas.map(persona => (
                <div
                  key={persona.id}
                  className={`persona-card ${activePersona === persona.id ? 'active' : ''}`}
                  style={{
                    padding: '15px',
                    border: `2px solid ${activePersona === persona.id ? '#00d4ff' : '#333'}`,
                    borderRadius: '8px',
                    backgroundColor: activePersona === persona.id ? '#1a2a3a' : '#2a2a2a',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onClick={() => setSelectedPersona(persona)}
                >
                  <h4 style={{ margin: '0 0 5px 0', color: activePersona === persona.id ? '#00d4ff' : '#fff' }}>
                    {persona.name}
                    {activePersona === persona.id && <span style={{ marginLeft: '10px' }}>⭐</span>}
                  </h4>
                  <p style={{ margin: '0', fontSize: '0.9em', color: '#ccc' }}>
                    {persona.description}
                  </p>
                  <button
                    className="button"
                    style={{ marginTop: '10px', width: '100%' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      activatePersona(persona.id);
                    }}
                    disabled={activePersona === persona.id}
                  >
                    {activePersona === persona.id ? 'Active' : 'Activate'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            {selectedPersona ? (
              <div>
                <h3>Persona Details: {selectedPersona.name}</h3>
                <div className="json-viewer">
                  <p style={{ marginTop: '0', fontStyle: 'italic' }}>{selectedPersona.description}</p>

                  <h4>Constraints</h4>
                  <ConstraintDisplay
                    constraint="local_inference_only"
                    value={selectedPersona.constraints.local_inference_only}
                    label="Local Inference Only"
                  />
                  <ConstraintDisplay
                    constraint="prohibit_external_calls"
                    value={selectedPersona.constraints.prohibit_external_calls}
                    label="Prohibit External Calls"
                  />
                  <ConstraintDisplay
                    constraint="max_execution_time"
                    value={selectedPersona.constraints.max_execution_time}
                    label="Max Execution Time"
                  />
                  <ConstraintDisplay
                    constraint="max_memory_usage"
                    value={selectedPersona.constraints.max_memory_usage}
                    label="Max Memory Usage"
                  />
                  <ConstraintDisplay
                    constraint="ambiguity_tolerance"
                    value={selectedPersona.constraints.ambiguity_tolerance}
                    label="Ambiguity Tolerance"
                  />
                  <ConstraintDisplay
                    constraint="require_evidence_threshold"
                    value={selectedPersona.constraints.require_evidence_threshold}
                    label="Evidence Threshold"
                  />
                  <ConstraintDisplay
                    constraint="prohibited_topics"
                    value={selectedPersona.constraints.prohibited_topics}
                    label="Prohibited Topics"
                  />
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
                Select a persona to view details
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PersonaManager;