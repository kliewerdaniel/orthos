import React, { useState } from 'react';

interface GraphNode {
  id: string;
  type: 'input' | 'output' | 'process';
  label: string;
  position: { x: number; y: number };
}

interface GraphEdge {
  id: string;
  source: string;
  target: string;
}

const GraphEditor: React.FC = () => {
  const [graphName, setGraphName] = useState('My Cognitive Graph');
  const [nodes, setNodes] = useState<GraphNode[]>([
    { id: 'input-1', type: 'input', label: 'Input Node (input.v1)', position: { x: 100, y: 100 } },
    { id: 'add-1', type: 'process', label: 'Arithmetic Node (add.v1)', position: { x: 300, y: 100 } },
    { id: 'output-1', type: 'output', label: 'Output Node (output.v1)', position: { x: 500, y: 100 } },
  ]);
  const [edges, setEdges] = useState<GraphEdge[]>([
    { id: 'e1-2', source: 'input-1', target: 'add-1' },
    { id: 'e2-3', source: 'add-1', target: 'output-1' },
  ]);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  const addNode = () => {
    const newNode: GraphNode = {
      id: `node-${Date.now()}`,
      type: 'process',
      label: 'New Node',
      position: { x: Math.random() * 400 + 50, y: Math.random() * 300 + 50 },
    };
    setNodes([...nodes, newNode]);
  };

  const updateNode = (id: string, updates: Partial<GraphNode>) => {
    setNodes(nodes.map(node =>
      node.id === id ? { ...node, ...updates } : node
    ));
  };

  const deleteNode = (id: string) => {
    setNodes(nodes.filter(node => node.id !== id));
    setEdges(edges.filter(edge => edge.source !== id && edge.target !== id));
    if (selectedNode === id) setSelectedNode(null);
  };

  const saveGraph = () => {
    const graphData = {
      name: graphName,
      nodes,
      edges,
    };
    console.log('Saving graph:', graphData);
    // TODO: Send to backend API
  };

  const loadGraph = () => {
    // TODO: Load from backend API
    console.log('Loading graph...');
  };

  const getNodeColor = (type: string) => {
    switch (type) {
      case 'input': return '#66ff66';
      case 'output': return '#ff6666';
      case 'process': return '#6666ff';
      default: return '#cccccc';
    }
  };

  return (
    <div className="graph-editor">
      <div className="panel">
        <h2>🕸️ Cognitive Graph Editor</h2>

        <div className="input-group">
          <label>Graph Name:</label>
          <input
            type="text"
            value={graphName}
            onChange={(e) => setGraphName(e.target.value)}
            placeholder="Enter graph name"
          />
        </div>

        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <button className="button" onClick={addNode}>
            ➕ Add Node
          </button>
          <button className="button" onClick={saveGraph}>
            💾 Save Graph
          </button>
          <button className="button" onClick={loadGraph}>
            📁 Load Graph
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
          <div style={{ height: '500px', border: '1px solid #333', borderRadius: '4px', position: 'relative', overflow: 'hidden' }}>
            <svg width="100%" height="100%" style={{ backgroundColor: '#1a1a1a' }}>
              {edges.map(edge => {
                const sourceNode = nodes.find(n => n.id === edge.source);
                const targetNode = nodes.find(n => n.id === edge.target);
                if (!sourceNode || !targetNode) return null;

                return (
                  <line
                    key={edge.id}
                    x1={sourceNode.position.x + 75}
                    y1={sourceNode.position.y + 25}
                    x2={targetNode.position.x + 75}
                    y2={targetNode.position.y + 25}
                    stroke="#00d4ff"
                    strokeWidth="2"
                    markerEnd="url(#arrowhead)"
                  />
                );
              })}
              <defs>
                <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
                  <polygon points="0 0, 10 3.5, 0 7" fill="#00d4ff" />
                </marker>
              </defs>

              {nodes.map(node => (
                <g key={node.id}>
                  <rect
                    x={node.position.x}
                    y={node.position.y}
                    width="150"
                    height="50"
                    fill={getNodeColor(node.type)}
                    stroke={selectedNode === node.id ? '#00d4ff' : '#333'}
                    strokeWidth={selectedNode === node.id ? '3' : '1'}
                    rx="5"
                    style={{ cursor: 'pointer' }}
                    onClick={() => setSelectedNode(node.id)}
                  />
                  <text
                    x={node.position.x + 75}
                    y={node.position.y + 30}
                    textAnchor="middle"
                    fill="#000"
                    fontSize="12"
                    fontWeight="bold"
                  >
                    {node.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div>
            {selectedNode ? (
              <div>
                <h3>Edit Node: {selectedNode}</h3>
                {(() => {
                  const node = nodes.find(n => n.id === selectedNode);
                  if (!node) return null;

                  return (
                    <div>
                      <div className="input-group">
                        <label>Label:</label>
                        <input
                          type="text"
                          value={node.label}
                          onChange={(e) => updateNode(node.id, { label: e.target.value })}
                        />
                      </div>
                      <div className="input-group">
                        <label>Type:</label>
                        <select
                          value={node.type}
                          onChange={(e) => updateNode(node.id, { type: e.target.value as GraphNode['type'] })}
                        >
                          <option value="input">Input</option>
                          <option value="process">Process</option>
                          <option value="output">Output</option>
                        </select>
                      </div>
                      <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                        <button
                          className="button"
                          style={{ backgroundColor: '#ff4444' }}
                          onClick={() => deleteNode(node.id)}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
                Select a node to edit its properties
              </div>
            )}
          </div>
        </div>

        <div style={{ marginTop: '20px' }}>
          <h3>Graph Structure</h3>
          <div className="json-viewer">
            <pre>
              {JSON.stringify({
                name: graphName,
                summary: {
                  nodeCount: nodes.length,
                  edgeCount: edges.length,
                  entryPoints: nodes.filter(n => n.type === 'input').map(n => n.id),
                  exitPoints: nodes.filter(n => n.type === 'output').map(n => n.id),
                },
                nodes: nodes,
                edges: edges,
              }, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GraphEditor;