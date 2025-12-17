"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import styled from "@emotion/styled";
import GraphViewLayout from "@/components/GraphViewLayout";
import { mockGraphData } from "@/data/mockData";
import { GraphNode } from "@/types/graph";
import { obsidianTheme } from "@/styles/obsidianTheme";

const SVGContainer = styled.div`
  width: 100%;
  max-width: 1200px;
  height: 600px;
  background: ${obsidianTheme.backgroundSecondary};
  border-radius: 8px;
  box-shadow: 0 4px 12px ${obsidianTheme.shadow};
  overflow: hidden;
  border: 1px solid ${obsidianTheme.border};
`;

const StyledSVG = styled.svg`
  width: 100%;
  height: 100%;
  cursor: grab;

  &:active {
    cursor: grabbing;
  }
`;

const NodeGroup = styled.g`
  cursor: pointer;
  transition: transform 0.3s ease, filter 0.3s ease;

  &:hover {
    transform: scale(1.15);
    filter: drop-shadow(0 0 8px ${obsidianTheme.glow});
  }
`;

const NodeCircle = styled.circle<{
  nodeType: string;
  isHovered: boolean;
  isSelected: boolean;
  isHighlighted: boolean;
}>`
  fill: ${(props) =>
    props.nodeType === "question"
      ? props.isSelected
        ? obsidianTheme.node.question.selected
        : props.isHovered
          ? obsidianTheme.node.question.hover
          : obsidianTheme.node.question.default
      : props.isSelected
        ? obsidianTheme.node.keyword.selected
        : props.isHovered
          ? obsidianTheme.node.keyword.hover
          : obsidianTheme.node.keyword.default};
  stroke: ${(props) => (props.isSelected ? obsidianTheme.text : obsidianTheme.backgroundSecondary)};
  stroke-width: ${(props) => (props.isSelected ? 2 : 1)};
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  filter: ${(props) => (props.isSelected ? `drop-shadow(0 0 12px ${obsidianTheme.glow})` : props.isHighlighted ? `drop-shadow(0 0 6px ${obsidianTheme.glow})` : `drop-shadow(0 0 4px ${obsidianTheme.glow})`)};
  opacity: ${(props) => (props.isHighlighted ? 1 : 0.7)};
`;

const NodeText = styled.text`
  fill: ${obsidianTheme.text};
  font-size: 12px;
  font-family: sans-serif;
  text-anchor: middle;
  dominant-baseline: middle;
  pointer-events: none;
  user-select: none;
  transition: opacity 0.3s ease;
`;

const EdgeLine = styled.line<{ isHighlighted: boolean }>`
  stroke: ${(props) => (props.isHighlighted ? obsidianTheme.node.question.default : obsidianTheme.edge.default)};
  stroke-width: ${(props) => (props.isHighlighted ? 2.5 : 1.5)};
  stroke-opacity: ${(props) => (props.isHighlighted ? 0.9 : 0.4)};
  pointer-events: none;
  filter: ${(props) => (props.isHighlighted ? `drop-shadow(0 0 4px ${obsidianTheme.glow})` : `drop-shadow(0 0 2px ${obsidianTheme.glow})`)};
  transition: all 0.3s ease;
`;

const InfoPanel = styled.div`
  margin-top: 1rem;
  padding: 1rem;
  background: ${obsidianTheme.backgroundSecondary};
  border-radius: 8px;
  max-width: 1200px;
  width: 100%;
  box-shadow: 0 2px 8px ${obsidianTheme.shadow};
  border: 1px solid ${obsidianTheme.border};
  color: ${obsidianTheme.textSecondary};
`;

interface NodePosition {
  x: number;
  y: number;
  node: GraphNode;
}

export default function SVGGraphView() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);
  const [dragNodeStart, setDragNodeStart] = useState({ x: 0, y: 0 });

  // 연결된 노드 ID 찾기
  const getConnectedNodeIds = (nodeId: string): Set<string> => {
    const connected = new Set<string>();
    mockGraphData.edges.forEach((edge) => {
      if (edge.sourceId === nodeId) connected.add(edge.targetId);
      if (edge.targetId === nodeId) connected.add(edge.sourceId);
    });
    return connected;
  };

  const connectedNodeIds = useMemo(() => {
    if (!hoveredNodeId && !selectedNodeId) return new Set<string>();
    const nodeId = selectedNodeId || hoveredNodeId;
    return nodeId ? getConnectedNodeIds(nodeId) : new Set<string>();
  }, [hoveredNodeId, selectedNodeId]);

  // 노드 위치 계산 (퍼진 형태 배치)
  const nodePositions = useMemo<NodePosition[]>(() => {
    const width = 1200;
    const height = 600;
    const padding = 100;
    const nodeCount = mockGraphData.nodes.length;
    
    // 그리드 기반 퍼진 배치
    const cols = Math.ceil(Math.sqrt(nodeCount * (width / height)));
    const rows = Math.ceil(nodeCount / cols);
    const cellWidth = (width - padding * 2) / cols;
    const cellHeight = (height - padding * 2) / rows;

    return mockGraphData.nodes.map((node, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      // 각 셀의 중심에 약간의 랜덤 오프셋 추가하여 더 자연스럽게
      const offsetX = (Math.random() - 0.5) * cellWidth * 0.3;
      const offsetY = (Math.random() - 0.5) * cellHeight * 0.3;
      
      return {
        x: padding + col * cellWidth + cellWidth / 2 + offsetX,
        y: padding + row * cellHeight + cellHeight / 2 + offsetY,
        node,
      };
    });
  }, []);

  // 노드 위치 상태 관리 (드래그 가능하게)
  const [currentNodePositions, setCurrentNodePositions] = useState<NodePosition[]>(nodePositions);

  useEffect(() => {
    setCurrentNodePositions(nodePositions);
  }, [nodePositions]);

  const handleMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    if (e.target instanceof SVGCircleElement || (e.target as any).closest(".node")) {
      const nodeElement = (e.target as any).closest(".node");
      if (nodeElement) {
        const nodeId = nodeElement.getAttribute("data-node-id");
        if (nodeId) {
          setSelectedNodeId(nodeId);
          setDraggedNodeId(nodeId);
          const rect = svgRef.current?.getBoundingClientRect();
          if (rect) {
            const nodePos = currentNodePositions.find((p) => p.node.id === nodeId);
            if (nodePos) {
              const x = (e.clientX - rect.left - offset.x) / scale;
              const y = (e.clientY - rect.top - offset.y) / scale;
              setDragNodeStart({ x: x - nodePos.x, y: y - nodePos.y });
            }
          }
        }
      }
    } else {
      setIsDragging(true);
      setDragStart({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;

    if (draggedNodeId) {
      // 노드 드래그
      const x = (e.clientX - rect.left - offset.x) / scale;
      const y = (e.clientY - rect.top - offset.y) / scale;
      const nodeIdx = currentNodePositions.findIndex((p) => p.node.id === draggedNodeId);
      if (nodeIdx !== -1) {
        setCurrentNodePositions((prev) => {
          const newPositions = [...prev];
          newPositions[nodeIdx] = {
            ...newPositions[nodeIdx],
            x: x - dragNodeStart.x,
            y: y - dragNodeStart.y,
          };
          return newPositions;
        });
      }
    } else if (isDragging) {
      // 캔버스 드래그
      setOffset({
        x: offset.x + (e.clientX - dragStart.x),
        y: offset.y + (e.clientY - dragStart.y),
      });
      setDragStart({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setDraggedNodeId(null);
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    const newScale = Math.max(0.5, Math.min(2, scale * delta));
    setScale(newScale);
  };

  const selectedNode = mockGraphData.nodes.find(
    (n) => n.id === selectedNodeId
  );
  const hoveredNode = mockGraphData.nodes.find((n) => n.id === hoveredNodeId);

  return (
    <GraphViewLayout title="SVG 기반 구현">
      <SVGContainer>
        <StyledSVG
          ref={svgRef}
          viewBox="0 0 1200 600"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onWheel={handleWheel}
        >
          <g transform={`translate(${offset.x}, ${offset.y}) scale(${scale})`}>
            {/* 엣지 그리기 */}
            {mockGraphData.edges.map((edge) => {
              const source = currentNodePositions.find(
                (p) => p.node.id === edge.sourceId
              );
              const target = currentNodePositions.find(
                (p) => p.node.id === edge.targetId
              );
              if (!source || !target) return null;

              const isHighlighted =
                connectedNodeIds.has(edge.sourceId) ||
                connectedNodeIds.has(edge.targetId);

              return (
                <EdgeLine
                  key={edge.id}
                  x1={source.x}
                  y1={source.y}
                  x2={target.x}
                  y2={target.y}
                  isHighlighted={isHighlighted}
                />
              );
            })}

            {/* 노드 그리기 */}
            {currentNodePositions.map((pos) => {
              const isHovered = hoveredNodeId === pos.node.id;
              const isSelected = selectedNodeId === pos.node.id;
              const isHighlighted = connectedNodeIds.has(pos.node.id);

              return (
                <NodeGroup
                  key={pos.node.id}
                  className="node"
                  data-node-id={pos.node.id}
                  onMouseEnter={() => setHoveredNodeId(pos.node.id)}
                  onMouseLeave={() => setHoveredNodeId(null)}
                  transform={`translate(${pos.x}, ${pos.y})`}
                >
                  <NodeCircle
                    cx={0}
                    cy={0}
                    r={isHovered || isSelected ? 20 : 16}
                    nodeType={pos.node.type}
                    isHovered={isHovered}
                    isSelected={isSelected}
                    isHighlighted={isHighlighted || isHovered || isSelected}
                  />
                  <NodeText x={0} y={0}>
                    {pos.node.label}
                  </NodeText>
                </NodeGroup>
              );
            })}
          </g>
        </StyledSVG>
      </SVGContainer>
      <InfoPanel>
        <p style={{ margin: 0, color: obsidianTheme.textSecondary }}>
          {hoveredNode
            ? `Hover: ${hoveredNode.label} (${hoveredNode.type}) - 연결된 노드 ${connectedNodeIds.size}개`
            : selectedNode
              ? `Selected: ${selectedNode.label} - ${
                  selectedNode.questionText || selectedNode.label
                } - 연결된 노드 ${connectedNodeIds.size}개`
              : "노드를 드래그하거나 클릭해보세요. 마우스 휠로 줌인/아웃 가능"}
        </p>
      </InfoPanel>
    </GraphViewLayout>
  );
}
