"use client";

import { useEffect, useRef, useState } from "react";
import { Brain, ZoomIn, ZoomOut, Maximize2 } from "lucide-react";

interface ConceptRelation {
  target: string;
  type: string;
  description: string;
}

interface Concept {
  id: string;
  name: string;
  description: string;
  document_ids: string[];
  relations: ConceptRelation[];
}

interface ConceptGraphProps {
  concepts: Concept[];
  selectedConceptId: string | null;
  onSelectConcept: (concept: Concept) => void;
}

interface Node {
  id: string;
  name: string;
  concept: Concept;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

interface Link {
  source: string; // node ID
  target: string; // node ID
  type: string;
  description: string;
}

export default function ConceptGraph({
  concepts,
  selectedConceptId,
  onSelectConcept,
}: ConceptGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const simulationRef = useRef<number | null>(null);

  // Graph state stored in refs for the physics loop
  const nodesRef = useRef<Node[]>([]);
  const linksRef = useRef<Link[]>([]);

  // React state to trigger render updates for the SVG
  const [renderNodes, setRenderNodes] = useState<Node[]>([]);
  const [renderLinks, setRenderLinks] = useState<Link[]>([]);

  // Canvas Viewport Transform (Zoom & Pan)
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);
  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef({ x: 0, y: 0 });

  // Dragging Node state
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);

  // Dimensions
  const [dimensions, setDimensions] = useState({ width: 800, height: 500 });

  // Sync concepts to nodes and links
  useEffect(() => {
    if (!concepts || concepts.length === 0) return;

    // Track width/height of viewport
    const width = containerRef.current?.clientWidth || 800;
    const height = 500;
    setDimensions({ width, height });

    const existingNodes = new Map(nodesRef.current.map((n) => [n.id, n]));
    const newNodes: Node[] = [];

    // 1. Process Nodes
    concepts.forEach((c) => {
      const existing = existingNodes.get(c.id);
      if (existing) {
        // Keep existing node position & velocity for smooth transitions
        newNodes.push({
          ...existing,
          concept: c, // update reference
          name: c.name,
        });
      } else {
        // Place new node around center
        const angle = Math.random() * Math.PI * 2;
        const radius = Math.random() * 80;
        newNodes.push({
          id: c.id,
          name: c.name,
          concept: c,
          x: width / 2 + Math.cos(angle) * radius,
          y: height / 2 + Math.sin(angle) * radius,
          vx: 0,
          vy: 0,
          radius: 35, // default collision radius
        });
      }
    });

    // 2. Process Links
    const newLinks: Link[] = [];
    concepts.forEach((sourceConcept) => {
      sourceConcept.relations.forEach((rel) => {
        // Find target concept by name (case-insensitive match)
        const targetConcept = concepts.find(
          (c) => c.name.toLowerCase() === rel.target.toLowerCase()
        );
        if (targetConcept && targetConcept.id !== sourceConcept.id) {
          // Avoid duplicate parallel links for visual cleanliness
          const linkExists = newLinks.some(
            (l) =>
              (l.source === sourceConcept.id && l.target === targetConcept.id) ||
              (l.source === targetConcept.id && l.target === sourceConcept.id)
          );
          if (!linkExists) {
            newLinks.push({
              source: sourceConcept.id,
              target: targetConcept.id,
              type: rel.type,
              description: rel.description,
            });
          }
        }
      });
    });

    nodesRef.current = newNodes;
    linksRef.current = newLinks;
    setRenderNodes([...newNodes]);
    setRenderLinks([...newLinks]);
  }, [concepts]);

  // Main force simulation loop
  useEffect(() => {
    if (nodesRef.current.length === 0) return;

    const width = dimensions.width;
    const height = dimensions.height;
    const centerX = width / 2;
    const centerY = height / 2;

    const runSimulation = () => {
      const nodes = nodesRef.current;
      const links = linksRef.current;
      const nodeMap = new Map(nodes.map((n) => [n.id, n]));

      // 1. Repulsion (Charge) force between all node pairs
      for (let i = 0; i < nodes.length; i++) {
        const n1 = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const n2 = nodes[j];
          const dx = n2.x - n1.x;
          const dy = n2.y - n1.y;
          const dist = Math.hypot(dx, dy) || 1;
          const minDistance = 150; // threshold for push force

          if (dist < minDistance) {
            const force = (minDistance - dist) * 0.08;
            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;

            // Apply opposite forces
            if (n1.id !== draggedNodeId) {
              n1.vx -= fx;
              n1.vy -= fy;
            }
            if (n2.id !== draggedNodeId) {
              n2.vx += fx;
              n2.vy += fy;
            }
          }
        }
      }

      // 2. Attraction (Spring) force along link connections
      for (const link of links) {
        const n1 = nodeMap.get(link.source);
        const n2 = nodeMap.get(link.target);
        if (!n1 || !n2) continue;

        const dx = n2.x - n1.x;
        const dy = n2.y - n1.y;
        const dist = Math.hypot(dx, dy) || 1;
        const targetLength = 160; // desired link distance
        const k = 0.035; // spring stiffness

        const force = (dist - targetLength) * k;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;

        if (n1.id !== draggedNodeId) {
          n1.vx += fx;
          n1.vy += fy;
        }
        if (n2.id !== draggedNodeId) {
          n2.vx -= fx;
          n2.vy -= fy;
        }
      }

      // 3. Center gravity pull & boundaries
      for (const node of nodes) {
        if (node.id === draggedNodeId) continue;

        // Pull towards screen center
        const dx = centerX - node.x;
        const dy = centerY - node.y;
        node.vx += dx * 0.006;
        node.vy += dy * 0.006;

        // Apply friction damping and update coordinates
        node.x += node.vx;
        node.y += node.vy;
        node.vx *= 0.82;
        node.vy *= 0.82;
      }

      // Force React state update
      setRenderNodes([...nodes]);
      simulationRef.current = requestAnimationFrame(runSimulation);
    };

    simulationRef.current = requestAnimationFrame(runSimulation);

    return () => {
      if (simulationRef.current) {
        cancelAnimationFrame(simulationRef.current);
      }
    };
  }, [dimensions, draggedNodeId]);

  // Pan interactions (mouse down on canvas)
  const handleCanvasMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    // Only pan if clicking the SVG background directly
    const target = e.target as SVGElement;
    if (target.tagName !== "svg" && target.id !== "grid-bg") return;

    setIsPanning(true);
    panStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (isPanning) {
      setPan({
        x: e.clientX - panStartRef.current.x,
        y: e.clientY - panStartRef.current.y,
      });
    } else if (draggedNodeId) {
      // Dragging node logic
      const rect = e.currentTarget.getBoundingClientRect();
      // Translate screen pointer coordinates into zoomed & panned SVG coordinate space
      const svgX = (e.clientX - rect.left - pan.x) / scale;
      const svgY = (e.clientY - rect.top - pan.y) / scale;

      const nodes = nodesRef.current;
      const node = nodes.find((n) => n.id === draggedNodeId);
      if (node) {
        node.x = svgX;
        node.y = svgY;
        node.vx = 0;
        node.vy = 0;
        setRenderNodes([...nodes]);
      }
    }
  };

  const handleCanvasMouseUp = () => {
    setIsPanning(false);
    setDraggedNodeId(null);
  };

  // Zoom controls
  const zoomIn = () => setScale((s) => Math.min(s + 0.15, 2.5));
  const zoomOut = () => setScale((s) => Math.max(s - 0.15, 0.4));
  const resetZoom = () => {
    setScale(1);
    setPan({ x: 0, y: 0 });
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const zoomIntensity = 0.05;
    const rect = e.currentTarget.getBoundingClientRect();
    
    // Zoom focus coordinates relative to SVG center
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Calculate next scale value
    const nextScale = e.deltaY < 0 
      ? Math.min(scale + zoomIntensity, 2.5) 
      : Math.max(scale - zoomIntensity, 0.4);

    // Shift pan to zoom centered on the cursor position
    const xs = (mouseX - pan.x) / scale;
    const ys = (mouseY - pan.y) / scale;
    
    setScale(nextScale);
    setPan({
      x: mouseX - xs * nextScale,
      y: mouseY - ys * nextScale,
    });
  };

  // Node Drag events
  const handleNodeDragStart = (e: React.PointerEvent, nodeId: string) => {
    e.stopPropagation();
    (e.target as Element).setPointerCapture(e.pointerId);
    setDraggedNodeId(nodeId);
  };

  const handleNodeDragEnd = (e: React.PointerEvent) => {
    e.stopPropagation();
    setDraggedNodeId(null);
  };

  return (
    <div 
      ref={containerRef} 
      className="relative w-full h-[520px] rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden shadow-inner flex flex-col"
    >
      {/* Top action/info bar inside graph */}
      <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/70 border border-slate-800/80 backdrop-blur-md">
          <Brain className="w-4 h-4 text-purple-400 animate-pulse" />
          <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider">
            Workspace: {concepts.length} Concept Nodes
          </span>
        </div>
        
        {/* Navigation / Zoom HUD panel */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-950/70 border border-slate-800/80 backdrop-blur-md pointer-events-auto">
          <button
            onClick={zoomIn}
            className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-all cursor-pointer"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={zoomOut}
            className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-all cursor-pointer"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <div className="h-4 w-px bg-slate-800 mx-0.5"></div>
          <button
            onClick={resetZoom}
            className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-all cursor-pointer"
            title="Recenter view"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* SVG Canvas Workspace */}
      <svg
        className="w-full h-full cursor-grab active:cursor-grabbing"
        onMouseDown={handleCanvasMouseDown}
        onMouseMove={handleCanvasMouseMove}
        onMouseUp={handleCanvasMouseUp}
        onWheel={handleWheel}
        onPointerUp={handleCanvasMouseUp}
      >
        <defs>
          {/* Futuristic grid background pattern that pans/zooms with the workspace */}
          <pattern
            id="dot-grid"
            width="32"
            height="32"
            patternUnits="userSpaceOnUse"
            patternTransform={`translate(${pan.x}, ${pan.y}) scale(${scale})`}
          >
            <circle cx="2" cy="2" r="1" fill="#334155" opacity="0.4" />
          </pattern>

          {/* Node shadow drop filter */}
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>

          {/* Line gradients for relationship links */}
          <linearGradient id="link-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9333ea" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#0d9488" stopOpacity="0.4" />
          </linearGradient>

          {/* Circle radial gradient for active selections */}
          <radialGradient id="select-grad">
            <stop offset="0%" stopColor="#9333ea" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#9333ea" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Grid dots */}
        <rect id="grid-bg" width="100%" height="100%" fill="url(#dot-grid)" />

        {/* Transformed Group containing the network graph items */}
        <g transform={`translate(${pan.x}, ${pan.y}) scale(${scale})`}>
          
          {/* 1. Connections/Links */}
          {renderLinks.map((link, idx) => {
            const sourceNode = renderNodes.find((n) => n.id === link.source);
            const targetNode = renderNodes.find((n) => n.id === link.target);
            if (!sourceNode || !targetNode) return null;

            // Determine if the link contains the selected node
            const isSourceSelected = sourceNode.id === selectedConceptId;
            const isTargetSelected = targetNode.id === selectedConceptId;
            const isHighlighted = isSourceSelected || isTargetSelected;

            return (
              <g key={`link-${idx}`} className="group/link">
                {/* Visual line */}
                <line
                  x1={sourceNode.x}
                  y1={sourceNode.y}
                  x2={targetNode.x}
                  y2={targetNode.y}
                  stroke={isHighlighted ? "#a855f7" : "url(#link-grad)"}
                  strokeWidth={isHighlighted ? 2.2 : 1.2}
                  strokeDasharray={isHighlighted && isTargetSelected ? "4 4" : "none"}
                  className="transition-all duration-300"
                />

                {/* Invisible thicker interaction line for hover */}
                <line
                  x1={sourceNode.x}
                  y1={sourceNode.y}
                  x2={targetNode.x}
                  y2={targetNode.y}
                  stroke="transparent"
                  strokeWidth={12}
                  className="cursor-pointer"
                />
                
                {/* Hover relation tag tooltip */}
                <title>{`${link.type}: ${link.description}`}</title>
              </g>
            );
          })}

          {/* 2. Nodes */}
          {renderNodes.map((node) => {
            const isSelected = node.id === selectedConceptId;
            
            // Check if this node is connected to the selected node
            let isConnectedToSelected = false;
            if (selectedConceptId && !isSelected) {
              isConnectedToSelected = renderLinks.some(
                (l) =>
                  (l.source === node.id && l.target === selectedConceptId) ||
                  (l.source === selectedConceptId && l.target === node.id)
              );
            }

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                className="group cursor-pointer select-none"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectConcept(node.concept);
                }}
                onPointerDown={(e) => handleNodeDragStart(e, node.id)}
                onPointerUp={handleNodeDragEnd}
              >
                {/* Selection Pulse Aura */}
                {isSelected && (
                  <circle
                    r="64"
                    fill="url(#select-grad)"
                    className="animate-[pulse_3s_infinite]"
                  />
                )}

                {/* Glowing Outer Highlight Ring */}
                <circle
                  r={isSelected ? 42 : isConnectedToSelected ? 37 : 33}
                  fill="none"
                  stroke={
                    isSelected 
                      ? "#c084fc" 
                      : isConnectedToSelected 
                      ? "#2dd4bf" 
                      : "#334155"
                  }
                  strokeWidth={isSelected ? 3.5 : isConnectedToSelected ? 2.5 : 1.5}
                  className="transition-all duration-300 shadow-lg"
                  opacity={isSelected || isConnectedToSelected ? 0.95 : 0.6}
                />

                {/* Core Circular Body */}
                <circle
                  r={isSelected ? 38 : isConnectedToSelected ? 34 : 30}
                  fill={
                    isSelected
                      ? "#6b21a8" // Deep purple for active
                      : isConnectedToSelected
                      ? "#0f766e" // Deep teal for connected
                      : "#1e293b" // Slate-800 for normal
                  }
                  className="transition-all duration-300 group-hover:scale-105 group-hover:fill-slate-800"
                />

                {/* Inner decorative light shine */}
                <circle
                  r={isSelected ? 38 : isConnectedToSelected ? 34 : 30}
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.08)"
                  strokeWidth={1}
                />

                {/* Node Concept Text Label inside the node (Centered) */}
                <text
                  textAnchor="middle"
                  dy=".3em"
                  fill={
                    isSelected
                      ? "#fae8ff"
                      : isConnectedToSelected
                      ? "#ccfbf1"
                      : "#f1f5f9"
                  }
                  fontSize={isSelected ? "11px" : "10px"}
                  fontWeight="800"
                  className="font-sans pointer-events-none transition-all duration-300"
                >
                  {node.name.length > 9 
                    ? `${node.name.substring(0, 8)}..` 
                    : node.name}
                </text>

                {/* Complete hover text tooltip */}
                <title>{node.name}</title>
              </g>
            );
          })}
        </g>
      </svg>
      
      {/* Help tooltip banner in the footer */}
      <div className="absolute bottom-4 left-4 pointer-events-none text-[9px] text-slate-500 font-bold uppercase tracking-widest flex items-center gap-1.5">
        <span>🖱️ Click & Drag canvas to Pan</span>
        <span>•</span>
        <span>🎡 Scroll to Zoom</span>
        <span>•</span>
        <span>🔴 Drag node to move</span>
      </div>
    </div>
  );
}
