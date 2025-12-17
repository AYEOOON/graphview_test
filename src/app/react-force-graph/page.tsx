"use client";

import { useState, useRef, useCallback, useMemo } from "react";
import styled from "@emotion/styled";
import ForceGraph2D from "react-force-graph-2d";
import GraphViewLayout from "@/components/GraphViewLayout";
import { forceGraphDataSets, ForceGraphData } from "@/data/forceGraphData";
import { obsidianTheme } from "@/styles/obsidianTheme";

const GraphContainer = styled.div`
  width: 100%;
  max-width: 1200px;
  height: 600px;
  background: ${obsidianTheme.backgroundSecondary};
  border-radius: 8px;
  box-shadow: 0 4px 12px ${obsidianTheme.shadow};
  overflow: hidden;
  border: 1px solid ${obsidianTheme.border};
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
  gap: 1rem;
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

const Select = styled.select`
  padding: 0.5rem 1rem;
  background: ${obsidianTheme.backgroundTertiary};
  color: ${obsidianTheme.text};
  border: 1px solid ${obsidianTheme.border};
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.875rem;
  transition: all 0.2s ease;

  &:hover {
    border-color: ${obsidianTheme.node.question.default};
  }

  &:focus {
    outline: none;
    border-color: ${obsidianTheme.node.question.default};
    box-shadow: 0 0 0 2px ${obsidianTheme.glow};
  }

  option {
    background: ${obsidianTheme.backgroundSecondary};
    color: ${obsidianTheme.text};
  }
`;

const InfoText = styled.p`
  margin: 0;
  color: ${obsidianTheme.textSecondary};
  flex: 1;
`;

export default function ReactForceGraphView() {
  const [selectedDataset, setSelectedDataset] = useState<string>("CS 알고리즘");
  const [hoveredNode, setHoveredNode] = useState<any>(null);
  const [selectedNode, setSelectedNode] = useState<any>(null);
  const [highlightedNodes, setHighlightedNodes] = useState<Set<string>>(new Set());
  const [highlightedLinks, setHighlightedLinks] = useState<Set<string>>(new Set());
  const fgRef = useRef<any>(null);

  // 초기 위치가 설정된 graphData 생성 (퍼진 형태 배치)
  const graphData: ForceGraphData = useMemo(() => {
    const baseData = forceGraphDataSets[selectedDataset as keyof typeof forceGraphDataSets];
    const width = 1200;
    const height = 600;
    const padding = 100;
    const nodeCount = baseData.nodes.length;
    
    // 그리드 기반 퍼진 배치
    const cols = Math.ceil(Math.sqrt(nodeCount * (width / height)));
    const rows = Math.ceil(nodeCount / cols);
    const cellWidth = (width - padding * 2) / cols;
    const cellHeight = (height - padding * 2) / rows;

    const nodesWithPosition = baseData.nodes.map((node, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      // 각 셀의 중심에 약간의 랜덤 오프셋 추가하여 더 자연스럽게
      const offsetX = (Math.random() - 0.5) * cellWidth * 0.3;
      const offsetY = (Math.random() - 0.5) * cellHeight * 0.3;
      
      return {
        ...node,
        x: padding + col * cellWidth + cellWidth / 2 + offsetX,
        y: padding + row * cellHeight + cellHeight / 2 + offsetY,
      };
    });

    return {
      ...baseData,
      nodes: nodesWithPosition,
    };
  }, [selectedDataset]);

  // 노드 색상 결정
  const getNodeColor = useCallback((node: any) => {
    if (selectedNode?.id === node.id) {
      return obsidianTheme.node.question.selected;
    }
    if (hoveredNode?.id === node.id) {
      return obsidianTheme.node.question.hover;
    }
    if (highlightedNodes.has(node.id)) {
      return obsidianTheme.node.keyword.hover;
    }
    // val 값에 따라 색상 변화
    const val = node.val || 5;
    if (val >= 9) {
      return obsidianTheme.node.question.default;
    } else if (val >= 7) {
      return obsidianTheme.node.keyword.default;
    } else {
      return obsidianTheme.edge.default;
    }
  }, [hoveredNode, selectedNode, highlightedNodes]);

  // 엣지 색상 결정
  const getLinkColor = useCallback((link: any) => {
    if (highlightedLinks.has(`${link.source.id || link.source}-${link.target.id || link.target}`)) {
      return obsidianTheme.node.question.default;
    }
    return obsidianTheme.edge.default;
  }, [highlightedLinks]);

  // 노드 호버 핸들러
  const handleNodeHover = useCallback((node: any) => {
    setHoveredNode(node || null);
    
    if (node) {
      // 연결된 노드와 엣지 하이라이트
      const connectedNodes = new Set<string>();
      const connectedLinks = new Set<string>();
      
      graphData.links.forEach((link) => {
        const sourceId = typeof link.source === 'string' ? link.source : link.source.id;
        const targetId = typeof link.target === 'string' ? link.target : link.target.id;
        
        if (sourceId === node.id || targetId === node.id) {
          connectedLinks.add(`${sourceId}-${targetId}`);
          if (sourceId === node.id) connectedNodes.add(targetId);
          if (targetId === node.id) connectedNodes.add(sourceId);
        }
      });
      
      setHighlightedNodes(connectedNodes);
      setHighlightedLinks(connectedLinks);
    } else {
      setHighlightedNodes(new Set());
      setHighlightedLinks(new Set());
    }
  }, [graphData]);

  // 노드 클릭 핸들러
  const handleNodeClick = useCallback((node: any) => {
    setSelectedNode(selectedNode?.id === node.id ? null : node);
    
    if (node && selectedNode?.id !== node.id) {
      // 연결된 노드와 엣지 하이라이트
      const connectedNodes = new Set<string>();
      const connectedLinks = new Set<string>();
      
      graphData.links.forEach((link) => {
        const sourceId = typeof link.source === 'string' ? link.source : link.source.id;
        const targetId = typeof link.target === 'string' ? link.target : link.target.id;
        
        if (sourceId === node.id || targetId === node.id) {
          connectedLinks.add(`${sourceId}-${targetId}`);
          if (sourceId === node.id) connectedNodes.add(targetId);
          if (targetId === node.id) connectedNodes.add(sourceId);
        }
      });
      
      setHighlightedNodes(connectedNodes);
      setHighlightedLinks(connectedLinks);
    } else {
      setHighlightedNodes(new Set());
      setHighlightedLinks(new Set());
    }
  }, [selectedNode, graphData]);

  // 그래프 초기화
  const handleGraphInit = useCallback(() => {
    if (fgRef.current) {
      // 그래프를 화면에 맞게 조정
      fgRef.current.zoomToFit(400, 20);
    }
  }, []);

  // 레이아웃 재시작
  const resetLayout = () => {
    if (fgRef.current) {
      fgRef.current.d3Force('charge')?.strength(-300);
      fgRef.current.d3Force('link')?.distance(100);
      fgRef.current.d3ReheatSimulation();
    }
  };

  // 데이터셋 변경 핸들러
  const handleDatasetChange = (datasetName: string) => {
    setSelectedDataset(datasetName);
    setHoveredNode(null);
    setSelectedNode(null);
    setHighlightedNodes(new Set());
    setHighlightedLinks(new Set());
  };

  return (
    <GraphViewLayout title="React Force Graph (react-force-graph-2d)">
      <GraphContainer>
        <ForceGraph2D
          ref={fgRef}
          graphData={graphData}
          nodeLabel={(node: any) => `${node.name}${node.val ? ` (val: ${node.val})` : ''}`}
          nodeRelSize={6}
          nodeVal={(node: any) => node.val || 5}
          nodeColor={getNodeColor}
          nodeCanvasObjectMode={() => 'after'}
          nodeCanvasObject={(node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
            const label = node.name;
            const fontSize = 12 / globalScale;
            ctx.font = `${fontSize}px Sans-Serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = obsidianTheme.text;
            ctx.fillText(label, node.x || 0, (node.y || 0) + (node.val || 5) * 1.5);
          }}
          linkColor={getLinkColor}
          linkWidth={(link: any) => {
            const linkKey = `${link.source.id || link.source}-${link.target.id || link.target}`;
            return highlightedLinks.has(linkKey) ? 2.5 : 1.5;
          }}
          linkDirectionalArrowLength={6}
          linkDirectionalArrowRelPos={1}
          linkDirectionalArrowColor={getLinkColor}
          onNodeHover={handleNodeHover}
          onNodeClick={handleNodeClick}
          onEngineStop={handleGraphInit}
          backgroundColor={obsidianTheme.backgroundSecondary}
          cooldownTicks={100}
          onZoomEnd={handleGraphInit}
        />
      </GraphContainer>
      <InfoPanel>
        <InfoText>
          {hoveredNode
            ? `Hover: ${hoveredNode.name}${hoveredNode.val ? ` (val: ${hoveredNode.val})` : ''} - 연결된 노드 ${highlightedNodes.size}개`
            : selectedNode
              ? `Selected: ${selectedNode.name}${selectedNode.val ? ` (val: ${selectedNode.val})` : ''} - 연결된 노드 ${highlightedNodes.size}개`
              : `데이터셋: ${selectedDataset} - 노드 ${graphData.nodes.length}개, 엣지 ${graphData.links.length}개`}
        </InfoText>
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          <Select
            value={selectedDataset}
            onChange={(e) => handleDatasetChange(e.target.value)}
          >
            {Object.keys(forceGraphDataSets).map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </Select>
          <ControlButton onClick={resetLayout}>레이아웃 재시작</ControlButton>
        </div>
      </InfoPanel>
    </GraphViewLayout>
  );
}

