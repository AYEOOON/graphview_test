// 그래프 데이터 타입 정의

export type NodeType = "question" | "keyword";

export interface GraphNode {
  id: string;
  type: NodeType;
  label: string;
  // 질문 노드의 경우 추가 정보
  questionText?: string;
}

export interface GraphEdge {
  id: string;
  sourceId: string;
  targetId: string;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

