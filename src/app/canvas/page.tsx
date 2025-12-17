"use client";

import { useEffect, useRef, useState, useCallback, useMemo } from "react";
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
  cursor: grab;

  &:active {
    cursor: grabbing;
  }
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

// 속도(vx, vy)와 고정 여부(fx, fy) 속성 추가
interface NodePosition {
  x: number;
  y: number;
  vx: number; // X축 속도
  vy: number; // Y축 속도
  fx?: number | null; // 드래그 중 고정된 X 좌표
  fy?: number | null; // 드래그 중 고정된 Y 좌표
  node: GraphNode;
}

export default function CanvasGraphView() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | undefined>(undefined);
  
  // 상태 관리
  const [hoveredNode, setHoveredNode] = useState<GraphNode | null>(null);
  // nodePositions는 ref로 관리하여 렌더링 루프 성능 최적화 (React state 업데이트 최소화)
  const positionsRef = useRef<NodePosition[]>([]); 
  const [forceUpdate, setForceUpdate] = useState(0); // 리렌더링 유발용

  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);
  const [isDraggingCanvas, setIsDraggingCanvas] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);

  // 물리 엔진 파라미터
  // 1. 척력 (Repulsion): 서로 밀어내는 힘
  // 힘이 셀수록 "확!" 하고 튕겨 나갑니다. 값을 줄이면 부드럽게 밀어냄
  // const REPULSION = 3000; 
  const REPULSION = 1500; // 3000 -> 500 (1/6로 감소)
  const SPRING_LENGTH = 200; // 기본 엣지 길이
  // 2. 탄성 (Spring Strength): 당기는 힘
  // 값이 높으면 고무줄처럼 "핑!" 하고 당겨오고, 낮으면 늘어난 엿가락처럼 천천히 따라옴
  // const SPRING_STRENGTH = 0.05;
  const SPRING_STRENGTH = 0.005; // 0.05 -> 0.005 (1/10로 감소)
  // 3. 마찰력/감쇠 (Damping): 속도 유지 비율
  // 1에 가까울수록 미끄럽게 계속 움직이고, 0에 가까울수록 뻑뻑해서 금방 멈춤
  // 물 속 느낌을 내려면 값을 낮춰야 함
  // const DAMPING = 0.9;
  const DAMPING = 0.75; // 0.9 -> 0.75 (저항 증가)

  // 연결 정보 캐싱
  const getConnectedNodeIds = useCallback((nodeId: string): Set<string> => {
    const connected = new Set<string>();
    mockGraphData.edges.forEach((edge) => {
      if (edge.sourceId === nodeId) connected.add(edge.targetId);
      if (edge.targetId === nodeId) connected.add(edge.sourceId);
    });
    return connected;
  }, []);

  const connectedNodeIds = useMemo(() => {
    if (!hoveredNode && !selectedNode) return new Set<string>();
    const nodeId = selectedNode?.id || hoveredNode?.id;
    return nodeId ? getConnectedNodeIds(nodeId) : new Set<string>();
  }, [hoveredNode, selectedNode, getConnectedNodeIds]);

  // 초기화
  useEffect(() => {
    const width = 1200;
    const height = 600;
    
    // 랜덤 분산 배치
    positionsRef.current = mockGraphData.nodes.map((node) => ({
      x: width / 2 + (Math.random() - 0.5) * 200,
      y: height / 2 + (Math.random() - 0.5) * 200,
      vx: 0,
      vy: 0,
      node,
    }));

    for (let i = 0; i < 150; i++) {
        updatePhysics(); 
    }
    
    setForceUpdate(n => n + 1);
  }, []);

// 물리 엔진 계산 함수
  const updatePhysics = () => {
    const nodes = positionsRef.current;
    const edges = mockGraphData.edges;

    // 1. 척력 (Repulsion): 서로 밀어냄
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const u = nodes[i];
        const v = nodes[j];
        
        let dx = v.x - u.x;
        let dy = v.y - u.y;
        let distSq = dx * dx + dy * dy || 1;
        const dist = Math.sqrt(distSq);

        // [변경 포인트 1] 키워드 노드는 더 강하게 밀어내서 공간 확보
        // 키워드 주변이 너무 복잡하지 않게 만듦
        let forceStrength = REPULSION;
        if (u.node.type === 'keyword' || v.node.type === 'keyword') {
            forceStrength *= 4.0; // 키워드가 포함되면 척력 4배
        }

        const force = forceStrength / distSq;
        
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;

        if (!u.fx) { u.vx -= fx; u.vy -= fy; }
        if (!v.fx) { v.vx += fx; v.vy += fy; }
      }
    }

    // 2. 인력 (Spring): 연결된 노드끼리 당김
    edges.forEach(edge => {
      // 엣지로 연결된 두 노드 객체 찾기
      const u = nodes.find(n => n.node.id === edge.sourceId);
      const v = nodes.find(n => n.node.id === edge.targetId);

      if (u && v) {
        let dx = v.x - u.x;
        let dy = v.y - u.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;

        // [변경 포인트 2] 연결 종류에 따른 목표 거리(Target Length) 차등 적용
        let targetLength = 100; // 기본 거리

        const isSourceKeyword = u.node.type === 'keyword';
        const isTargetKeyword = v.node.type === 'keyword';

        if (isSourceKeyword && isTargetKeyword) {
            // [A] 키워드끼리의 연결 (주제 간 연결) -> 아주 멀리 띄움
            targetLength = 500; 
        } else if (isSourceKeyword || isTargetKeyword) {
            // [B] 질문과 키워드의 연결 -> 가깝게 묶음
            targetLength = 80;
        } else {
            // [C] 질문끼리의 연결 (혹시 있다면) -> 중간 정도
            targetLength = 100;
        }

        // Hooke's Law
        const displacement = dist - targetLength;
        const force = displacement * SPRING_STRENGTH;
        
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;

        if (!u.fx) { u.vx += fx; u.vy += fy; }
        if (!v.fx) { v.vx -= fx; v.vy -= fy; }
      }
    });

    // 3. 중앙 중력 (Center Gravity)
    const centerX = 1200 / 2;
    const centerY = 600 / 2;
    nodes.forEach(node => {
        if(!node.fx) {
            // 화면 밖으로 너무 퍼지지 않게 잡아주는 힘
            node.vx += (centerX - node.x) * 0.005; 
            node.vy += (centerY - node.y) * 0.005;
        }
    });

    // 4. 위치 업데이트 및 마찰
    const MAX_SPEED = 2.0; 
    nodes.forEach(node => {
      if (node.fx !== null && node.fx !== undefined) {
        node.x = node.fx;
        node.y = node.fy!;
        node.vx = 0; node.vy = 0;
      } else {
        node.vx *= DAMPING;
        node.vy *= DAMPING;

        const speed = Math.sqrt(node.vx * node.vx + node.vy * node.vy);
        if (speed > MAX_SPEED) {
          const ratio = MAX_SPEED / speed;
          node.vx *= ratio;
          node.vy *= ratio;
        }

        node.x += node.vx;
        node.y += node.vy;
      }
      if(Math.abs(node.vx) < 0.01) node.vx = 0;
      if(Math.abs(node.vy) < 0.01) node.vy = 0;
    });
  };

  // 렌더링 로직
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // [중요] 매 프레임마다 물리 계산 수행
    updatePhysics();

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    if(canvas.width !== rect.width * dpr) {
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
    }
    
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); // Reset transform
    ctx.clearRect(0, 0, rect.width, rect.height);
    
    // 배경
    ctx.fillStyle = obsidianTheme.backgroundSecondary;
    ctx.fillRect(0, 0, rect.width, rect.height);

    ctx.save();
    ctx.translate(offset.x, offset.y);
    ctx.scale(scale, scale);

    // 엣지 그리기
    mockGraphData.edges.forEach((edge) => {
      const source = positionsRef.current.find((p) => p.node.id === edge.sourceId);
      const target = positionsRef.current.find((p) => p.node.id === edge.targetId);
      if (source && target) {
        const isHighlighted =
          connectedNodeIds.has(edge.sourceId) || connectedNodeIds.has(edge.targetId);
        
        ctx.beginPath();
        ctx.moveTo(source.x, source.y);
        ctx.lineTo(target.x, target.y);
        ctx.strokeStyle = isHighlighted ? obsidianTheme.node.question.default : obsidianTheme.edge.default;
        ctx.lineWidth = isHighlighted ? 2 : 1;
        ctx.globalAlpha = isHighlighted ? 0.8 : 0.3;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    });

    // 노드 그리기
    positionsRef.current.forEach((pos) => {
      const isHovered = hoveredNode?.id === pos.node.id;
      const isSelected = selectedNode?.id === pos.node.id;
      const isHighlighted = connectedNodeIds.has(pos.node.id);

      ctx.beginPath();
      const radius = isHovered || isSelected ? 20 : 16;
      ctx.arc(pos.x, pos.y, radius, 0, 2 * Math.PI);

      // 색상 로직
      if (pos.node.type === "question") {
        ctx.fillStyle = isSelected ? obsidianTheme.node.question.selected : obsidianTheme.node.question.default;
      } else {
        ctx.fillStyle = isSelected ? obsidianTheme.node.keyword.selected : obsidianTheme.node.keyword.default;
      }
      
      ctx.globalAlpha = isHighlighted || isHovered || isSelected ? 1 : 0.6;
      ctx.fill();
      ctx.globalAlpha = 1;

      // 텍스트
      ctx.fillStyle = obsidianTheme.text;
      ctx.font = "12px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(pos.node.label, pos.x, pos.y);
    });

    ctx.restore();
  }, [offset, scale, hoveredNode, selectedNode, connectedNodeIds]); // 의존성에서 nodePositions 제거 (ref 사용)

  // 애니메이션 루프
  useEffect(() => {
    let animationId: number;
    const animate = () => {
      render();
      animationId = requestAnimationFrame(animate);
    };
    animationId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationId);
  }, [render]);

  // 마우스 핸들러 수정
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left - offset.x) / scale;
    const y = (e.clientY - rect.top - offset.y) / scale;

    // 클릭된 노드 찾기
    const clickedNode = positionsRef.current.find(pos => {
        const dist = Math.sqrt(Math.pow(x - pos.x, 2) + Math.pow(y - pos.y, 2));
        return dist <= 20;
    });

    if (clickedNode) {
      setSelectedNode(clickedNode.node);
      setDraggedNodeId(clickedNode.node.id);
      
      // [중요] 드래그 시작 시 해당 노드의 고정 위치(fx, fy) 설정
      clickedNode.fx = x;
      clickedNode.fy = y;
    } else {
      setIsDraggingCanvas(true);
      setDragStart({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left - offset.x) / scale;
    const y = (e.clientY - rect.top - offset.y) / scale;

    if (draggedNodeId) {
      // [중요] 드래그 중인 노드의 고정 위치 업데이트 -> 물리 엔진이 나머지를 따라오게 함
      const node = positionsRef.current.find(n => n.node.id === draggedNodeId);
      if (node) {
        node.fx = x;
        node.fy = y;
      }
    } else if (isDraggingCanvas) {
        setOffset({
            x: offset.x + (e.clientX - dragStart.x),
            y: offset.y + (e.clientY - dragStart.y),
          });
          setDragStart({ x: e.clientX, y: e.clientY });
    } else {
        // Hover 체크
        const hovered = positionsRef.current.find(pos => {
            const dist = Math.sqrt(Math.pow(x - pos.x, 2) + Math.pow(y - pos.y, 2));
            return dist <= 20;
        });
        setHoveredNode(hovered ? hovered.node : null);
    }
  };

  const handleMouseUp = () => {
    if (draggedNodeId) {
      // 드래그 종료 시 고정 해제 -> 물리 엔진에 의해 다시 움직임
      const node = positionsRef.current.find(n => n.node.id === draggedNodeId);
      if (node) {
        node.fx = null;
        node.fy = null;
      }
    }
    setDraggedNodeId(null);
    setIsDraggingCanvas(false);
  };

  return (
    <GraphViewLayout title="Canvas 기반 그래프 뷰어">
      <CanvasContainer>
        <Canvas
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp} // 화면 밖으로 나가면 드래그 해제
          onWheel={(e) => {
             e.preventDefault();
             const delta = e.deltaY > 0 ? 0.9 : 1.1;
             setScale(s => Math.max(0.1, Math.min(5, s * delta)));
          }}
        />
      </CanvasContainer>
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