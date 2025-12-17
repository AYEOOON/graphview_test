// react-force-graph용 목데이터 세트들

export interface ForceGraphNode {
  id: string;
  name: string;
  val?: number;
  [key: string]: any;
}

export interface ForceGraphLink {
  source: string | ForceGraphNode;
  target: string | ForceGraphNode;
  [key: string]: any;
}

export interface ForceGraphData {
  nodes: ForceGraphNode[];
  links: ForceGraphLink[];
}

// 데이터 세트 1: CS 알고리즘 그래프
export const csAlgorithmData: ForceGraphData = {
  nodes: [
    { id: "sort1", name: "Quick Sort", val: 8 },
    { id: "sort2", name: "Merge Sort", val: 8 },
    { id: "sort3", name: "Heap Sort", val: 7 },
    { id: "search1", name: "Binary Search", val: 6 },
    { id: "search2", name: "Linear Search", val: 4 },
    { id: "tree1", name: "BST", val: 7 },
    { id: "tree2", name: "AVL Tree", val: 9 },
    { id: "graph1", name: "Dijkstra", val: 8 },
    { id: "graph2", name: "BFS", val: 6 },
    { id: "graph3", name: "DFS", val: 6 },
  ],
  links: [
    { source: "sort1", target: "sort2" },
    { source: "sort1", target: "sort3" },
    { source: "search1", target: "tree1" },
    { source: "search1", target: "tree2" },
    { source: "tree1", target: "tree2" },
    { source: "graph1", target: "graph2" },
    { source: "graph1", target: "graph3" },
    { source: "graph2", target: "graph3" },
    { source: "sort1", target: "search1" },
    { source: "tree2", target: "graph1" },
  ],
};

// 데이터 세트 2: 소셜 네트워크 그래프
export const socialNetworkData: ForceGraphData = {
  nodes: [
    { id: "user1", name: "Alice", val: 10 },
    { id: "user2", name: "Bob", val: 8 },
    { id: "user3", name: "Charlie", val: 7 },
    { id: "user4", name: "Diana", val: 9 },
    { id: "user5", name: "Eve", val: 6 },
    { id: "user6", name: "Frank", val: 5 },
    { id: "user7", name: "Grace", val: 8 },
    { id: "user8", name: "Henry", val: 7 },
  ],
  links: [
    { source: "user1", target: "user2" },
    { source: "user1", target: "user3" },
    { source: "user1", target: "user4" },
    { source: "user2", target: "user3" },
    { source: "user2", target: "user5" },
    { source: "user3", target: "user6" },
    { source: "user4", target: "user7" },
    { source: "user4", target: "user8" },
    { source: "user5", target: "user6" },
    { source: "user7", target: "user8" },
    { source: "user1", target: "user7" },
    { source: "user2", target: "user8" },
  ],
};

// 데이터 세트 3: 기술 스택 그래프
export const techStackData: ForceGraphData = {
  nodes: [
    { id: "frontend1", name: "React", val: 10 },
    { id: "frontend2", name: "Vue", val: 8 },
    { id: "frontend3", name: "Angular", val: 7 },
    { id: "backend1", name: "Node.js", val: 9 },
    { id: "backend2", name: "Python", val: 9 },
    { id: "backend3", name: "Java", val: 8 },
    { id: "db1", name: "PostgreSQL", val: 8 },
    { id: "db2", name: "MongoDB", val: 7 },
    { id: "db3", name: "Redis", val: 6 },
    { id: "cloud1", name: "AWS", val: 9 },
    { id: "cloud2", name: "Docker", val: 8 },
  ],
  links: [
    { source: "frontend1", target: "backend1" },
    { source: "frontend2", target: "backend1" },
    { source: "frontend3", target: "backend3" },
    { source: "backend1", target: "db1" },
    { source: "backend1", target: "db2" },
    { source: "backend2", target: "db1" },
    { source: "backend2", target: "db3" },
    { source: "backend3", target: "db1" },
    { source: "db1", target: "cloud1" },
    { source: "db2", target: "cloud1" },
    { source: "backend1", target: "cloud2" },
    { source: "backend2", target: "cloud2" },
  ],
};

// 데이터 세트 4: 지식 그래프 (큰 그래프)
export const knowledgeGraphData: ForceGraphData = {
  nodes: [
    { id: "ai1", name: "Machine Learning", val: 10 },
    { id: "ai2", name: "Deep Learning", val: 9 },
    { id: "ai3", name: "Neural Networks", val: 8 },
    { id: "ai4", name: "NLP", val: 8 },
    { id: "ai5", name: "Computer Vision", val: 7 },
    { id: "data1", name: "Data Science", val: 9 },
    { id: "data2", name: "Statistics", val: 7 },
    { id: "data3", name: "Big Data", val: 8 },
    { id: "web1", name: "Web Development", val: 8 },
    { id: "web2", name: "Mobile Dev", val: 7 },
    { id: "web3", name: "Cloud Computing", val: 9 },
    { id: "sec1", name: "Cybersecurity", val: 8 },
    { id: "sec2", name: "Cryptography", val: 7 },
  ],
  links: [
    { source: "ai1", target: "ai2" },
    { source: "ai2", target: "ai3" },
    { source: "ai1", target: "ai4" },
    { source: "ai1", target: "ai5" },
    { source: "ai1", target: "data1" },
    { source: "data1", target: "data2" },
    { source: "data1", target: "data3" },
    { source: "data3", target: "web3" },
    { source: "web1", target: "web2" },
    { source: "web1", target: "web3" },
    { source: "web3", target: "sec1" },
    { source: "sec1", target: "sec2" },
    { source: "ai4", target: "data1" },
    { source: "ai5", target: "data1" },
  ],
};

// 모든 데이터 세트
export const forceGraphDataSets = {
  "CS 알고리즘": csAlgorithmData,
  "소셜 네트워크": socialNetworkData,
  "기술 스택": techStackData,
  "지식 그래프": knowledgeGraphData,
};

