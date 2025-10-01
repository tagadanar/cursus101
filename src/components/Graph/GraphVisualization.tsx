import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { KnowledgeNode, Edge } from '@/data/types';
import { useStore } from '@/store/useStore';
import ContextMenu from '@/components/Editor/ContextMenu';

interface GraphVisualizationProps {
  nodes: KnowledgeNode[];
  edges: Edge[];
  width?: number;
  height?: number;
}

const GraphVisualization: React.FC<GraphVisualizationProps> = ({
  nodes,
  edges,
  width = 1200,
  height = 800,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const {
    selectNode,
    highlightPath,
    clearHighlight,
    highlightedPath,
    editMode,
    edgeCreationMode,
    edgeCreationSource,
    setEdgeCreationSource,
    completeEdgeCreation,
    selectEdge,
    duplicateNode,
    deleteNode,
    setEdgeCreationMode,
  } = useStore();
  const [tooltip, setTooltip] = useState<{ x: number; y: number; content: string } | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; node: KnowledgeNode } | null>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    // Clear previous content
    d3.select(svgRef.current).selectAll('*').remove();

    // If no nodes, just show empty state
    if (nodes.length === 0) {
      return;
    }

    const svg = d3.select(svgRef.current);

    // Create zoom behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .on('zoom', (event) => {
        container.attr('transform', event.transform);
      });

    svg.call(zoom);

    // Create container for zoom/pan
    const container = svg.append('g');

    // Define arrow markers for directed edges
    const defs = container.append('defs');

    defs.append('marker')
      .attr('id', 'arrow-prerequisite')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 25)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-5L10,0L0,5')
      .attr('fill', '#3b82f6');

    // Color scale for categories
    const categoryColors = d3.scaleOrdinal<string>()
      .domain([
        'Mathematics & Logic',
        'Computer Science Theory',
        'Operating Systems',
        'Hardware & Architecture',
        'Network Fundamentals',
        'Programming Fundamentals',
        'Web Development',
        'Software Engineering',
        'Database Systems',
        'Data Science & Analytics',
        'Machine Learning Fundamentals',
        'AI Applications',
        'Cloud Computing',
        'DevOps & SRE',
        'Cybersecurity Fundamentals',
        'Compliance & Governance',
        'Agile & Lean',
        'Business Fundamentals',
        'Professional Development',
        'Communication',
        'Teamwork & Collaboration',
      ])
      .range([
        '#3B82F6', // blue
        '#8B5CF6', // violet
        '#EC4899', // pink
        '#F97316', // orange
        '#EAB308', // yellow
        '#84CC16', // lime
        '#10B981', // emerald
        '#14B8A6', // teal
        '#06B6D4', // cyan
        '#0EA5E9', // sky
        '#6366F1', // indigo
        '#A855F7', // purple
        '#E11D48', // rose
        '#DC2626', // red
        '#059669', // green
        '#7C3AED', // purple
        '#2563EB', // blue
        '#DB2777', // pink
        '#9333EA', // purple
        '#F59E0B', // amber
        '#4ADE80', // green
      ]);

    // Size scale for hours
    const sizeScale = d3.scaleLinear()
      .domain([0, 160])
      .range([8, 30]);

    // Create force simulation
    const simulation = d3.forceSimulation<KnowledgeNode>(nodes)
      .force('link', d3.forceLink<KnowledgeNode, Edge>(edges)
        .id(d => d.id)
        .distance(100)
        .strength(0.5))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(d => sizeScale((d as KnowledgeNode).hours || 40) + 5))
      .alpha(0.3)  // Start with lower alpha for faster settling
      .alphaDecay(0.05);  // Faster decay for quicker stabilization

    // Track simulation progress for testing
    let tickCount = 0;
    const maxTicks = 300;  // Limit iterations for stability

    // Create links
    const link = container.append('g')
      .selectAll('line')
      .data(edges)
      .enter()
      .append('line')
      .attr('class', d => `edge-path ${d.type}`)
      .attr('stroke', d => {
        switch (d.type) {
          case 'prerequisite': return '#3b82f6';
          case 'builds-upon': return '#10b981';
          case 'related': return '#8b5cf6';
          default: return '#9ca3af';
        }
      })
      .attr('stroke-width', 1.5)
      .attr('marker-end', d => d.type === 'prerequisite' ? 'url(#arrow-prerequisite)' : '')
      .style('cursor', editMode && !edgeCreationMode ? 'pointer' : 'default')
      .on('click', (event, d) => {
        if (editMode && !edgeCreationMode) {
          event.stopPropagation();
          selectEdge(d);
        }
      })
      .on('mouseenter', (event, _d) => {
        if (editMode && !edgeCreationMode) {
          d3.select(event.target).attr('stroke-width', 3);
        }
      })
      .on('mouseleave', (event) => {
        if (editMode && !edgeCreationMode) {
          d3.select(event.target).attr('stroke-width', 1.5);
        }
      });

    // Create nodes
    const nodeGroup = container.append('g')
      .selectAll('g')
      .data(nodes)
      .enter()
      .append('g')
      .attr('class', 'node-group')
      .call(d3.drag<SVGGElement, KnowledgeNode>()
        .on('start', (event, d) => {
          if (!event.active) simulation.alphaTarget(0.3).restart();
          d.fx = d.x;
          d.fy = d.y;
        })
        .on('drag', (event, d) => {
          d.fx = event.x;
          d.fy = event.y;
        })
        .on('end', (event, d) => {
          if (!event.active) simulation.alphaTarget(0);
          d.fx = null;
          d.fy = null;
        }));

    // Add circles to nodes
    nodeGroup.append('circle')
      .attr('r', d => sizeScale(d.hours || 40))
      .attr('fill', d => categoryColors(d.category))
      .attr('stroke', (d) => {
        if (edgeCreationMode && edgeCreationSource === d.id) return '#a855f7'; // Purple for source
        if (editMode) return '#f97316'; // Orange for edit mode
        return '#fff'; // White default
      })
      .attr('stroke-width', (d) => {
        if (edgeCreationMode && edgeCreationSource === d.id) return 5; // Thick for source
        if (editMode) return 3;
        return 2;
      })
      .attr('class', 'node-circle')
      .style('cursor', editMode || edgeCreationMode ? 'pointer' : 'default')
      .on('click', (event, d) => {
        event.stopPropagation();
        setContextMenu(null); // Close context menu on click

        if (edgeCreationMode) {
          // Edge creation mode
          if (!edgeCreationSource) {
            // First click: select source
            setEdgeCreationSource(d.id);
          } else {
            // Second click: create edge
            completeEdgeCreation(d.id);
          }
        } else {
          // Normal mode: select node
          selectNode(d);
          highlightPath(d.id);
        }
      })
      .on('contextmenu', (event, d) => {
        if (editMode && !edgeCreationMode) {
          event.preventDefault();
          event.stopPropagation();
          setContextMenu({
            x: event.clientX,
            y: event.clientY,
            node: d,
          });
        }
      })
      .on('mouseenter', (event, d) => {
        const [x, y] = d3.pointer(event, svg.node());
        let content = `${d.name}\n${d.category}\n${d.hours ? `${d.hours}h` : ''}\nYear ${d.year}`;

        if (edgeCreationMode) {
          if (!edgeCreationSource) {
            content += '\n(Click to set as source)';
          } else if (edgeCreationSource === d.id) {
            content += '\n(Source selected)';
          } else {
            content += '\n(Click to create edge)';
          }
        } else if (editMode) {
          content += '\n(Click to edit)';
        }

        setTooltip({ x, y: y - 10, content });

        // Add hover effect in edit mode
        if (editMode && !edgeCreationMode) {
          d3.select(event.target).attr('stroke-width', 4);
        }
      })
      .on('mouseleave', (event, d) => {
        setTooltip(null);
        if (editMode && !edgeCreationMode) {
          d3.select(event.target).attr('stroke-width', 3);
        } else if (edgeCreationMode && edgeCreationSource !== d.id) {
          d3.select(event.target).attr('stroke-width', editMode ? 3 : 2);
        }
      });

    // Add labels to nodes
    nodeGroup.append('text')
      .attr('class', 'node-label')
      .attr('text-anchor', 'middle')
      .attr('dy', '.35em')
      .text(d => {
        // Truncate long names
        const maxLength = 15;
        return d.name.length > maxLength ? d.name.substring(0, maxLength) + '...' : d.name;
      })
      .style('pointer-events', 'none');

    // Update highlighted state
    const updateHighlight = () => {
      nodeGroup.selectAll('circle')
        .classed('dimmed', d => highlightedPath.length > 0 && !highlightedPath.includes((d as KnowledgeNode).id))
        .classed('highlighted', d => highlightedPath.includes((d as KnowledgeNode).id));

      link
        .classed('dimmed', d => {
          if (highlightedPath.length === 0) return false;
          const source = typeof d.source === 'object' ? (d.source as KnowledgeNode).id : d.source as string;
          const target = typeof d.target === 'object' ? (d.target as KnowledgeNode).id : d.target as string;
          return !highlightedPath.includes(source) || !highlightedPath.includes(target);
        })
        .classed('highlighted', d => {
          const source = typeof d.source === 'object' ? (d.source as KnowledgeNode).id : d.source as string;
          const target = typeof d.target === 'object' ? (d.target as KnowledgeNode).id : d.target as string;
          return highlightedPath.includes(source) && highlightedPath.includes(target);
        });
    };

    // Update positions on simulation tick
    simulation.on('tick', () => {
      tickCount++;

      link
        .attr('x1', d => typeof d.source === 'object' ? (d.source as KnowledgeNode).x! : 0)
        .attr('y1', d => typeof d.source === 'object' ? (d.source as KnowledgeNode).y! : 0)
        .attr('x2', d => typeof d.target === 'object' ? (d.target as KnowledgeNode).x! : 0)
        .attr('y2', d => typeof d.target === 'object' ? (d.target as KnowledgeNode).y! : 0);

      nodeGroup.attr('transform', d => `translate(${d.x},${d.y})`);

      updateHighlight();

      // Stop simulation after max iterations or when alpha is very low
      if (tickCount >= maxTicks || simulation.alpha() < 0.01) {
        simulation.stop();
        // Add data attribute to indicate stability for testing
        svg.attr('data-simulation-stable', 'true');
      }
    });

    // Handle simulation end
    simulation.on('end', () => {
      svg.attr('data-simulation-stable', 'true');
    });

    // Clear highlight on background click
    svg.on('click', () => {
      selectNode(null);
      clearHighlight();
      setContextMenu(null);
    });

    // Initial highlight update
    updateHighlight();

    // Cleanup
    return () => {
      simulation.stop();
    };
  }, [
    nodes,
    edges,
    width,
    height,
    selectNode,
    highlightPath,
    clearHighlight,
    highlightedPath,
    editMode,
    edgeCreationMode,
    edgeCreationSource,
    setEdgeCreationSource,
    completeEdgeCreation,
    selectEdge,
  ]);

  return (
    <div className="relative w-full h-full">
      <svg ref={svgRef} className="graph-svg" width={width} height={height} />
      {tooltip && (
        <div
          className="tooltip"
          style={{
            left: tooltip.x,
            top: tooltip.y,
          }}
        >
          {tooltip.content.split('\n').map((line, i) => (
            <div key={i}>{line}</div>
          ))}
        </div>
      )}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          node={contextMenu.node}
          onClose={() => setContextMenu(null)}
          onEdit={() => {
            selectNode(contextMenu.node);
          }}
          onDuplicate={() => {
            duplicateNode(contextMenu.node.id);
          }}
          onDelete={() => {
            if (confirm(`Delete "${contextMenu.node.name}"?`)) {
              deleteNode(contextMenu.node.id);
            }
          }}
          onAddConnection={() => {
            setEdgeCreationMode(true);
            setEdgeCreationSource(contextMenu.node.id);
          }}
          onViewDetails={() => {
            selectNode(contextMenu.node);
          }}
          onHighlightPath={() => {
            highlightPath(contextMenu.node.id);
          }}
        />
      )}
    </div>
  );
};

export default GraphVisualization;