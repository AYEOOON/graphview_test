"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import styled from "@emotion/styled";
import GraphViewLayout from "@/components/GraphViewLayout";
import { mockGraphData } from "@/data/mockData";
import { GraphNode } from "@/types/graph";
import { obsidianTheme } from "@/styles/obsidianTheme";

const CanvasContainer = styled.div`
  width: 100%;
  max-width: 1200px;
  height: 600px;
  background: ${obsidianTheme.backgroundSecondary};
  border-radius: 8px;
  box-shadow: 0 4px 12px ${obsidianTheme.shadow};
  position: relative;
  overflow: hidden;
  border: 1px solid ${obsidianTheme.border};
`;

const Canvas = styled.canvas`
  width: 100%;
  height: 100%;
  cursor: pointer;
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
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const ControlButton = styled.button`
  padding: 0.5rem 1rem;
  background: ${obsidianTheme.node.question.default};
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.875rem;
  transition: all 0.2s ease;

  &:hover {
    background: ${obsidianTheme.node.question.hover};
    transform: translateY(-1px);
    box-shadow: 0 4px 8px ${obsidianTheme.shadow};
  }
`;

interface NodePosition {
  x: number;
  y: number;
  vx: number;
  vy: number;
  node: GraphNode;
}

interface ForceDirectedGraphProps {
  width: number;
  height: number;
}

export default function ForceDirectedGraphView() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | undefined>(undefined);
  const nodePositionsRef = useRef<NodePosition[]>([]);
  const hoveredNodeRef = useRef<GraphNode | null>(null);
  const selectedNodeRef = useRef<GraphNode | null>(null);
  const [hoveredNode, setHoveredNode] = useState<GraphNode | null>(null);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [isRunning, setIsRunning] = useState(true);
  const [nodePositions, setNodePositions] = useState<NodePosition[]>([]);
  const [draggedNode, setDraggedNode] = useState<string | null>(null);
  const draggedNodeRef = useRef<string | null>(null);

  // ref 동기화
  useEffect(() => {
    nodePositionsRef.current = nodePositions;
  }, [nodePositions]);

  useEffect(() => {
    hoveredNodeRef.current = hoveredNode;
  }, [hoveredNode]);

  useEffect(() => {
    selectedNodeRef.current = selectedNode;
  }, [selectedNode]);

  useEffect(() => {
    draggedNodeRef.current = draggedNode;
  }, [draggedNode]);

  // Force-directed layout 파라미터
  const k = Math.sqrt((1200 * 600) / mockGraphData.nodes.length); // Spring length
  const repulsionStrength = 1000; // Repulsion force strength
  const attractionStrength = 0.01; // Attraction force strength
  const damping = 0.9; // Velocity damping

  // 초기 위치 설정 (퍼진 형태 배치)
  useEffect(() => {
    const width = 1200;
    const height = 600;
    const padding = 100;
    const nodeCount = mockGraphData.nodes.length;
    
    // 그리드 기반 퍼진 배치
    const cols = Math.ceil(Math.sqrt(nodeCount * (width / height)));
    const rows = Math.ceil(nodeCount / cols);
    const cellWidth = (width - padding * 2) / cols;
    const cellHeight = (height - padding * 2) / rows;

    const positions: NodePosition[] = mockGraphData.nodes.map((node, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      // 각 셀의 중심에 약간의 랜덤 오프셋 추가하여 더 자연스럽게
      const offsetX = (Math.random() - 0.5) * cellWidth * 0.3;
      const offsetY = (Math.random() - 0.5) * cellHeight * 0.3;
      
      return {
        x: padding + col * cellWidth + cellWidth / 2 + offsetX,
        y: padding + row * cellHeight + cellHeight / 2 + offsetY,
        vx: 0,
        vy: 0,
        node,
      };
    });
    setNodePositions(positions);
  }, []);

  // Force-directed layout 계산
  const updatePositions = useCallback(() => {
    setNodePositions((prev) => {
      const newPositions = prev.map((pos) => ({ ...pos }));
      const currentDraggedNode = draggedNodeRef.current;

      // Repulsion force (모든 노드 쌍에 대해)
      for (let i = 0; i < newPositions.length; i++) {
        for (let j = i + 1; j < newPositions.length; j++) {
          const dx = newPositions[i].x - newPositions[j].x;
          const dy = newPositions[i].y - newPositions[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = repulsionStrength / (distance * distance);

          const fx = (dx / distance) * force;
          const fy = (dy / distance) * force;

          newPositions[i].vx += fx;
          newPositions[i].vy += fy;
          newPositions[j].vx -= fx;
          newPositions[j].vy -= fy;
        }
      }

      // Attraction force (연결된 노드 쌍에 대해)
      mockGraphData.edges.forEach((edge) => {
        const sourceIdx = newPositions.findIndex(
          (p) => p.node.id === edge.sourceId
        );
        const targetIdx = newPositions.findIndex(
          (p) => p.node.id === edge.targetId
        );

        if (sourceIdx === -1 || targetIdx === -1) return;

        const dx = newPositions[targetIdx].x - newPositions[sourceIdx].x;
        const dy = newPositions[targetIdx].y - newPositions[sourceIdx].y;
        const distance = Math.sqrt(dx * dx + dy * dy) || 1;
        const force = (distance - k) * attractionStrength;

        const fx = (dx / distance) * force;
        const fy = (dy / distance) * force;

        newPositions[sourceIdx].vx += fx;
        newPositions[sourceIdx].vy += fy;
        newPositions[targetIdx].vx -= fx;
        newPositions[targetIdx].vy -= fy;
      });

      // 위치 업데이트 및 경계 처리
      newPositions.forEach((pos) => {
        if (currentDraggedNode !== pos.node.id) {
          pos.vx *= damping;
          pos.vy *= damping;
          pos.x += pos.vx;
          pos.y += pos.vy;

          // 경계 처리
          const margin = 50;
          if (pos.x < margin) {
            pos.x = margin;
            pos.vx *= -0.5;
          }
          if (pos.x > 1200 - margin) {
            pos.x = 1200 - margin;
            pos.vx *= -0.5;
          }
          if (pos.y < margin) {
            pos.y = margin;
            pos.vy *= -0.5;
          }
          if (pos.y > 600 - margin) {
            pos.y = 600 - margin;
            pos.vy *= -0.5;
          }
        }
      });

      return newPositions;
    });
  }, [k, repulsionStrength, attractionStrength, damping]);

  // 렌더링 함수 (ref를 사용하여 최신 상태 접근)
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;

    // 배경 지우기
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
    ctx.fillStyle = obsidianTheme.backgroundSecondary;
    ctx.fillRect(0, 0, canvas.width / dpr, canvas.height / dpr);

    const currentPositions = nodePositionsRef.current;
    const currentHoveredNode = hoveredNodeRef.current;
    const currentSelectedNode = selectedNodeRef.current;

    // 엣지 그리기
    ctx.strokeStyle = obsidianTheme.edge.default;
    ctx.lineWidth = 1.5;
    ctx.shadowBlur = 2;
    ctx.shadowColor = obsidianTheme.glow;
    mockGraphData.edges.forEach((edge) => {
      const source = currentPositions.find((p) => p.node.id === edge.sourceId);
      const target = currentPositions.find((p) => p.node.id === edge.targetId);
      if (source && target) {
        ctx.beginPath();
        ctx.moveTo(source.x, source.y);
        ctx.lineTo(target.x, target.y);
        ctx.stroke();
      }
    });

    // 노드 그리기
    currentPositions.forEach((pos) => {
      const isHovered = currentHoveredNode?.id === pos.node.id;
      const isSelected = currentSelectedNode?.id === pos.node.id;

      ctx.beginPath();
      ctx.arc(pos.x, pos.y, isHovered || isSelected ? 20 : 15, 0, 2 * Math.PI);
      
      // 그림자 효과
      ctx.shadowBlur = isSelected ? 12 : isHovered ? 8 : 4;
      ctx.shadowColor = obsidianTheme.glow;
      
      ctx.fillStyle =
        pos.node.type === "question"
          ? isSelected
            ? obsidianTheme.node.question.selected
            : isHovered
              ? obsidianTheme.node.question.hover
              : obsidianTheme.node.question.default
          : isSelected
            ? obsidianTheme.node.keyword.selected
            : isHovered
              ? obsidianTheme.node.keyword.hover
              : obsidianTheme.node.keyword.default;
      ctx.fill();
      ctx.strokeStyle = isSelected ? obsidianTheme.text : obsidianTheme.backgroundSecondary;
      ctx.lineWidth = isSelected ? 2 : 1;
      ctx.stroke();

      // 그림자 리셋
      ctx.shadowBlur = 0;

      ctx.fillStyle = obsidianTheme.text;
      ctx.font = "12px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(pos.node.label, pos.x, pos.y);
    });
  }, []);

  // 애니메이션 루프
  useEffect(() => {
    if (!isRunning) {
      // 일시정지 시에도 한 번 렌더링
      render();
      return;
    }

    const animate = () => {
      updatePositions();
      render();
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isRunning, updatePositions, render]);

  // 마우스 이벤트 처리
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (draggedNode) {
      const nodeIdx = nodePositions.findIndex((p) => p.node.id === draggedNode);
      if (nodeIdx !== -1) {
        setNodePositions((prev) => {
          const newPositions = [...prev];
          newPositions[nodeIdx] = {
            ...newPositions[nodeIdx],
            x,
            y,
            vx: 0,
            vy: 0,
          };
          return newPositions;
        });
      }
    } else {
      let foundNode: GraphNode | null = null;
      nodePositions.forEach((pos) => {
        const distance = Math.sqrt(
          Math.pow(x - pos.x, 2) + Math.pow(y - pos.y, 2)
        );
        if (distance <= 18) {
          foundNode = pos.node;
        }
      });
      setHoveredNode(foundNode);
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    let clickedNode: GraphNode | null = null;
    const currentPositions = nodePositionsRef.current;
    for (let i = 0; i < currentPositions.length; i++) {
      const pos = currentPositions[i];
      const distance = Math.sqrt(
        Math.pow(x - pos.x, 2) + Math.pow(y - pos.y, 2)
      );
      if (distance <= 18) {
        clickedNode = pos.node;
        break;
      }
    }

    if (clickedNode) {
      setSelectedNode(clickedNode);
      setDraggedNode(clickedNode.id);
    }
  };

  const handleMouseUp = () => {
    setDraggedNode(null);
  };

  const handleMouseLeave = () => {
    setHoveredNode(null);
    setDraggedNode(null);
  };

  const toggleAnimation = () => {
    setIsRunning(!isRunning);
  };

  const resetLayout = () => {
    const width = 1200;
    const height = 600;
    const padding = 100;
    const nodeCount = mockGraphData.nodes.length;
    
    // 그리드 기반 퍼진 배치
    const cols = Math.ceil(Math.sqrt(nodeCount * (width / height)));
    const rows = Math.ceil(nodeCount / cols);
    const cellWidth = (width - padding * 2) / cols;
    const cellHeight = (height - padding * 2) / rows;

    const positions: NodePosition[] = mockGraphData.nodes.map((node, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      // 각 셀의 중심에 약간의 랜덤 오프셋 추가하여 더 자연스럽게
      const offsetX = (Math.random() - 0.5) * cellWidth * 0.3;
      const offsetY = (Math.random() - 0.5) * cellHeight * 0.3;
      
      return {
        x: padding + col * cellWidth + cellWidth / 2 + offsetX,
        y: padding + row * cellHeight + cellHeight / 2 + offsetY,
        vx: 0,
        vy: 0,
        node,
      };
    });
    setNodePositions(positions);
    setIsRunning(true);
  };

  return (
    <GraphViewLayout title="Force-directed Layout">
      <CanvasContainer>
        <Canvas
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
        />
      </CanvasContainer>
      <InfoPanel>
        <p style={{ margin: 0, color: obsidianTheme.textSecondary }}>
          {hoveredNode
            ? `Hover: ${hoveredNode.label} (${hoveredNode.type})`
            : selectedNode
              ? `Selected: ${selectedNode.label} - ${
                  selectedNode.questionText || selectedNode.label
                }`
              : "노드를 드래그하여 위치를 변경할 수 있습니다"}
        </p>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <ControlButton onClick={toggleAnimation}>
            {isRunning ? "일시정지" : "재생"}
          </ControlButton>
          <ControlButton onClick={resetLayout}>레이아웃 초기화</ControlButton>
        </div>
      </InfoPanel>
    </GraphViewLayout>
  );
}

