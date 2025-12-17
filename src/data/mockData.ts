import { GraphData } from "@/types/graph";

export const mockGraphData: GraphData = {
  nodes: [
    // ==========================================
    // 자료구조 & 알고리즘 (Q1 ~ Q5)
    // ==========================================
    { id: "q1", type: "question", label: "Q1", questionText: "시간 복잡도 O(n log n)을 가진 정렬 알고리즘은?" },
    { id: "q2", type: "question", label: "Q2", questionText: "스택과 큐의 차이점은?" },
    { id: "q3", type: "question", label: "Q3", questionText: "이진 탐색 트리에서 삽입 연산의 시간 복잡도는?" },
    { id: "q4", type: "question", label: "Q4", questionText: "해시 테이블의 충돌 해결 방법은?" },
    { id: "q5", type: "question", label: "Q5", questionText: "그래프에서 최단 경로를 찾는 알고리즘은?" },

    // ==========================================
    // 운영체제 (OS) (Q6 ~ Q10)
    // ==========================================
    { id: "q6", type: "question", label: "Q6", questionText: "프로세스와 스레드의 차이점은 무엇인가?" },
    { id: "q7", type: "question", label: "Q7", questionText: "교착 상태(Deadlock)의 발생 조건 4가지는?" },
    { id: "q8", type: "question", label: "Q8", questionText: "가상 메모리와 페이징 기법의 장점은?" },
    { id: "q9", type: "question", label: "Q9", questionText: "컨텍스트 스위칭(Context Switching)이란?" },
    { id: "q10", type: "question", label: "Q10", questionText: "뮤텍스(Mutex)와 세마포어(Semaphore)의 차이는?" },

    // ==========================================
    // 네트워크 (Network) (Q11 ~ Q14)
    // ==========================================
    { id: "q11", type: "question", label: "Q11", questionText: "TCP 3-way Handshake 과정에 대해 설명하시오." },
    { id: "q12", type: "question", label: "Q12", questionText: "HTTP와 HTTPS의 차이점은?" },
    { id: "q13", type: "question", label: "Q13", questionText: "OSI 7계층 중 전송 계층의 역할은?" },
    { id: "q14", type: "question", label: "Q14", questionText: "DNS(Domain Name System)의 작동 원리는?" },

    // ==========================================
    // 데이터베이스 (DB) (Q15 ~ Q18)
    // ==========================================
    { id: "q15", type: "question", label: "Q15", questionText: "데이터베이스 인덱스(Index)의 장단점은?" },
    { id: "q16", type: "question", label: "Q16", questionText: "트랜잭션의 ACID 성질이란?" },
    { id: "q17", type: "question", label: "Q17", questionText: "정규화(Normalization)를 하는 이유는?" },
    { id: "q18", type: "question", label: "Q18", questionText: "RDBMS와 NoSQL의 차이점은?" },

    // ==========================================
    // 디자인 패턴 & 기타 (Q19 ~ Q20)
    // ==========================================
    { id: "q19", type: "question", label: "Q19", questionText: "싱글톤(Singleton) 패턴의 문제점은?" },
    { id: "q20", type: "question", label: "Q20", questionText: "MVC 패턴의 구조와 역할은?" },


    // ------------------------------------------
    // 키워드 노드들 (Keyword Nodes)
    // ------------------------------------------
    
    // [기존 키워드] k1 ~ k9
    { id: "k1", type: "keyword", label: "정렬" },
    { id: "k2", type: "keyword", label: "시간복잡도" }, // Bridge Keyword (알고리즘 <-> DB)
    { id: "k3", type: "keyword", label: "자료구조" },
    { id: "k4", type: "keyword", label: "스택" }, // Bridge (자료구조 <-> OS 메모리)
    { id: "k5", type: "keyword", label: "큐" },
    { id: "k6", type: "keyword", label: "트리" }, // Bridge (자료구조 <-> DB 인덱스)
    { id: "k7", type: "keyword", label: "해시" },
    { id: "k8", type: "keyword", label: "그래프" },
    { id: "k9", type: "keyword", label: "알고리즘" },

    // [신규 키워드] OS 관련 (k10 ~ k14)
    { id: "k10", type: "keyword", label: "OS" },
    { id: "k11", type: "keyword", label: "프로세스" },
    { id: "k12", type: "keyword", label: "스레드" },
    { id: "k13", type: "keyword", label: "메모리" }, // Bridge (OS <-> 자료구조)
    { id: "k14", type: "keyword", label: "동기화" },

    // [신규 키워드] 네트워크 관련 (k15 ~ k18)
    { id: "k15", type: "keyword", label: "네트워크" },
    { id: "k16", type: "keyword", label: "TCP/IP" },
    { id: "k17", type: "keyword", label: "HTTP" },
    { id: "k18", type: "keyword", label: "보안" },

    // [신규 키워드] DB 관련 (k19 ~ k21)
    { id: "k19", type: "keyword", label: "데이터베이스" },
    { id: "k20", type: "keyword", label: "트랜잭션" },
    { id: "k21", type: "keyword", label: "인덱스" },

    // [신규 키워드] 디자인 패턴 (k22)
    { id: "k22", type: "keyword", label: "디자인패턴" },
  ],

  edges: [
    // --- [기존] Q1 ~ Q5 연결 ---
    { id: "e1", sourceId: "q1", targetId: "k1" },
    { id: "e2", sourceId: "q1", targetId: "k2" },
    { id: "e3", sourceId: "q1", targetId: "k9" },
    { id: "e4", sourceId: "q2", targetId: "k3" },
    { id: "e5", sourceId: "q2", targetId: "k4" },
    { id: "e6", sourceId: "q2", targetId: "k5" },
    { id: "e7", sourceId: "q3", targetId: "k6" },
    { id: "e8", sourceId: "q3", targetId: "k2" },
    { id: "e9", sourceId: "q3", targetId: "k3" },
    { id: "e10", sourceId: "q4", targetId: "k7" },
    { id: "e11", sourceId: "q4", targetId: "k3" },
    { id: "e12", sourceId: "q5", targetId: "k8" },
    { id: "e13", sourceId: "q5", targetId: "k9" },
    // 키워드 간 연결
    { id: "e14", sourceId: "k1", targetId: "k9" },
    { id: "e15", sourceId: "k4", targetId: "k5" },
    { id: "e16", sourceId: "k6", targetId: "k8" },

    // --- [신규] OS 그룹 연결 ---
    { id: "e17", sourceId: "q6", targetId: "k10" }, // OS
    { id: "e18", sourceId: "q6", targetId: "k11" }, // 프로세스
    { id: "e19", sourceId: "q6", targetId: "k12" }, // 스레드
    { id: "e20", sourceId: "q7", targetId: "k10" }, // OS
    { id: "e21", sourceId: "q7", targetId: "k14" }, // 동기화
    { id: "e22", sourceId: "q8", targetId: "k10" }, // OS
    { id: "e23", sourceId: "q8", targetId: "k13" }, // 메모리
    { id: "e24", sourceId: "q9", targetId: "k10" }, // OS
    { id: "e25", sourceId: "q9", targetId: "k11" }, // 프로세스
    { id: "e26", sourceId: "q10", targetId: "k14" }, // 동기화
    { id: "e27", sourceId: "q10", targetId: "k10" }, // OS

    // * 교차 연결 (OS <-> 자료구조) *
    // 스택(k4)은 메모리 영역이기도 함
    { id: "e_cross_1", sourceId: "q8", targetId: "k4" }, // 가상메모리 - 스택(영역)

    // --- [신규] 네트워크 그룹 연결 ---
    { id: "e28", sourceId: "q11", targetId: "k15" }, // 네트워크
    { id: "e29", sourceId: "q11", targetId: "k16" }, // TCP/IP
    { id: "e30", sourceId: "q12", targetId: "k15" }, // 네트워크
    { id: "e31", sourceId: "q12", targetId: "k17" }, // HTTP
    { id: "e32", sourceId: "q12", targetId: "k18" }, // 보안
    { id: "e33", sourceId: "q13", targetId: "k15" }, // 네트워크
    { id: "e34", sourceId: "q13", targetId: "k16" }, // TCP/IP
    { id: "e35", sourceId: "q14", targetId: "k15" }, // 네트워크
    { id: "e36", sourceId: "q14", targetId: "k17" }, // HTTP (DNS는 웹과 연관 깊음)

    // --- [신규] DB 그룹 연결 ---
    { id: "e37", sourceId: "q15", targetId: "k19" }, // DB
    { id: "e38", sourceId: "q15", targetId: "k21" }, // 인덱스
    
    // * 교차 연결 (DB <-> 알고리즘/자료구조) *
    // 인덱스는 B-Tree 자료구조를 씀 -> k6(트리)
    { id: "e_cross_2", sourceId: "q15", targetId: "k6" }, 
    // 인덱스는 시간복잡도와 관련 -> k2(시간복잡도)
    { id: "e_cross_3", sourceId: "q15", targetId: "k2" },

    { id: "e39", sourceId: "q16", targetId: "k19" }, // DB
    { id: "e40", sourceId: "q16", targetId: "k20" }, // 트랜잭션
    { id: "e41", sourceId: "q17", targetId: "k19" }, // DB
    { id: "e42", sourceId: "q18", targetId: "k19" }, // DB
    { id: "e43", sourceId: "q18", targetId: "k3" },  // 자료구조 (NoSQL은 다양한 자료구조 사용)

    // --- [신규] 디자인 패턴 연결 ---
    { id: "e44", sourceId: "q19", targetId: "k22" }, // 디자인패턴
    { id: "e45", sourceId: "q19", targetId: "k13" }, // 메모리 (싱글톤은 메모리 효율 관련)
    { id: "e46", sourceId: "q20", targetId: "k22" }, // 디자인패턴
    { id: "e47", sourceId: "q20", targetId: "k17" }, // HTTP (MVC는 웹 프레임워크에서 많이 씀)
  ],
};