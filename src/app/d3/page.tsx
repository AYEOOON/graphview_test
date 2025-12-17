"use client";

import { useEffect, useRef, useState } from "react";
import styled from "@emotion/styled";
import * as d3 from "d3";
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

export default function D3GraphView() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoveredNode, setHoveredNode] = useState<GraphNode | null>(null);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const simulationRef = useRef<d3.Simulation<any, any> | null>(null);

  useEffect(() => {
    const svg = d3.select(svgRef.current);
    if (!svg.node()) return;

    // 기존 요소 제거
    svg.selectAll("*").remove();

    const width = 1200;
    const height = 600;

    // Zoom 및 Pan 설정
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 3])
      .on("zoom", (event) => {
        container.attr("transform", event.transform);
      });

    svg.call(zoom);

    const container = svg
      .append("g")
      .attr("class", "container");

    // 노드와 엣지 데이터 준비
    const nodes = mockGraphData.nodes.map((node) => ({ ...node }));
    
    // 엣지를 D3.js 형식으로 변환 (sourceId/targetId -> source/target)
    const links = mockGraphData.edges.map((edge) => ({
      ...edge,
      source: edge.sourceId,
      target: edge.targetId,
    }));

    // Force simulation 설정
    const simulation = d3
      .forceSimulation(nodes as any)
      .force(
        "link",
        d3
          .forceLink(links)
          .id((d: any) => d.id)
          .distance(100)
          .strength(0.5)
      )
      .force("charge", d3.forceManyBody().strength(-300))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide().radius(25));

    simulationRef.current = simulation;

    // 엣지 그리기
    const link = container
      .append("g")
      .attr("class", "links")
      .selectAll("line")
      .data(links)
      .enter()
      .append("line")
      .attr("stroke", obsidianTheme.edge.default)
      .attr("stroke-width", 1.5)
      .attr("stroke-opacity", 0.6)
      .style("filter", "drop-shadow(0 0 2px rgba(124, 58, 237, 0.2))");

    // 노드 그리기
    const node = container
      .append("g")
      .attr("class", "nodes")
      .selectAll("g")
      .data(nodes)
      .enter()
      .append("g")
      .attr("class", "node")
      .call(
        d3
          .drag<SVGGElement, any>()
          .on("start", (event, d) => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
          })
          .on("drag", (event, d) => {
            d.fx = event.x;
            d.fy = event.y;
          })
          .on("end", (event, d) => {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
          })
      )
      .on("mouseenter", (event, d) => {
        setHoveredNode(d);
        d3.select(event.currentTarget)
          .select("circle")
          .transition()
          .duration(200)
          .attr("r", 20)
          .attr("stroke-width", 2);
      })
      .on("mouseleave", (event, d) => {
        if (selectedNode?.id !== d.id) {
          setHoveredNode(null);
          d3.select(event.currentTarget)
            .select("circle")
            .transition()
            .duration(200)
            .attr("r", 15)
            .attr("stroke-width", 1);
        }
      })
      .on("click", (event, d) => {
        event.stopPropagation();
        setSelectedNode(selectedNode?.id === d.id ? null : d);
      });

    // 노드 원
    node
      .append("circle")
      .attr("r", 15)
      .attr("fill", (d: any) =>
        d.type === "question"
          ? obsidianTheme.node.question.default
          : obsidianTheme.node.keyword.default
      )
      .attr("stroke", obsidianTheme.backgroundSecondary)
      .attr("stroke-width", 1)
      .style("filter", "drop-shadow(0 0 4px rgba(124, 58, 237, 0.3))")
      .transition()
      .duration(300)
      .style("opacity", 1);

    // 노드 라벨
    node
      .append("text")
      .text((d: any) => d.label)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("fill", obsidianTheme.text)
      .attr("font-size", "12px")
      .attr("font-family", "sans-serif")
      .attr("pointer-events", "none")
      .style("user-select", "none");

    // Simulation tick
    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      node.attr("transform", (d: any) => `translate(${d.x},${d.y})`);
    });

    // 선택된 노드 스타일 업데이트
    return () => {
      simulation.stop();
    };
  }, []);

  // 선택된 노드 스타일 업데이트
  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    const nodes = svg.selectAll<SVGGElement, any>(".node");

    nodes.each(function (d: any) {
      const nodeElement = d3.select(this);
      const circle = nodeElement.select("circle");
      const isSelected = selectedNode?.id === d.id;

      if (isSelected) {
        circle
          .transition()
          .duration(200)
          .attr("r", 20)
          .attr("fill", (d: any) =>
            d.type === "question"
              ? obsidianTheme.node.question.selected
              : obsidianTheme.node.keyword.selected
          )
          .attr("stroke", obsidianTheme.text)
          .attr("stroke-width", 2)
          .style("filter", "drop-shadow(0 0 8px rgba(124, 58, 237, 0.6))");
      } else if (hoveredNode?.id !== d.id) {
        circle
          .transition()
          .duration(200)
          .attr("r", 15)
          .attr("fill", (d: any) =>
            d.type === "question"
              ? obsidianTheme.node.question.default
              : obsidianTheme.node.keyword.default
          )
          .attr("stroke", obsidianTheme.backgroundSecondary)
          .attr("stroke-width", 1)
          .style("filter", "drop-shadow(0 0 4px rgba(124, 58, 237, 0.3))");
      }
    });
  }, [selectedNode, hoveredNode]);

  const resetLayout = () => {
    if (simulationRef.current) {
      simulationRef.current.alpha(1).restart();
    }
  };

  return (
    <GraphViewLayout title="D3.js 기반 구현">
      <SVGContainer>
        <StyledSVG ref={svgRef} viewBox="0 0 1200 600" />
      </SVGContainer>
      <InfoPanel>
        <p style={{ margin: 0, color: obsidianTheme.textSecondary }}>
          {hoveredNode
            ? `Hover: ${hoveredNode.label} (${hoveredNode.type})`
            : selectedNode
              ? `Selected: ${selectedNode.label} - ${
                  selectedNode.questionText || selectedNode.label
                }`
              : "노드를 드래그하거나 클릭해보세요. 마우스 휠로 줌인/아웃 가능"}
        </p>
        <ControlButton onClick={resetLayout}>레이아웃 재시작</ControlButton>
      </InfoPanel>
    </GraphViewLayout>
  );
}

