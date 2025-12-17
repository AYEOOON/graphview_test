"use client";

import Link from "next/link";
import styled from "@emotion/styled";
import { obsidianTheme } from "@/styles/obsidianTheme";

const Container = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  background: ${obsidianTheme.background};
  background-image: radial-gradient(
    circle at 20% 50%,
    rgba(124, 58, 237, 0.1) 0%,
    transparent 50%
  ),
  radial-gradient(
    circle at 80% 80%,
    rgba(5, 150, 105, 0.1) 0%,
    transparent 50%
  );
`;

const Title = styled.h1`
  font-size: 2.5rem;
  font-weight: 700;
  color: ${obsidianTheme.text};
  margin-bottom: 1rem;
  text-align: center;
  text-shadow: 0 2px 8px ${obsidianTheme.shadow};
`;

const Subtitle = styled.p`
  font-size: 1.125rem;
  color: ${obsidianTheme.textSecondary};
  margin-bottom: 3rem;
  text-align: center;
  max-width: 600px;
`;

const ButtonGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  width: 100%;
  max-width: 1200px;
`;

const Button = styled(Link)`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  background: ${obsidianTheme.backgroundSecondary};
  border: 1px solid ${obsidianTheme.border};
  border-radius: 12px;
  text-decoration: none;
  color: ${obsidianTheme.text};
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px ${obsidianTheme.shadow};
  position: relative;
  overflow: hidden;

  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(124, 58, 237, 0.1),
      transparent
    );
    transition: left 0.5s ease;
  }

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px ${obsidianTheme.shadow},
      0 0 20px ${obsidianTheme.glow};
    border-color: ${obsidianTheme.node.question.default};

    &::before {
      left: 100%;
    }
  }
`;

const ButtonTitle = styled.h2`
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: ${obsidianTheme.node.question.default};
  position: relative;
  z-index: 1;
`;

const ButtonDescription = styled.p`
  font-size: 0.875rem;
  color: ${obsidianTheme.textSecondary};
  text-align: center;
  line-height: 1.5;
  position: relative;
  z-index: 1;
`;

export default function Home() {
  const graphViewOptions = [
    {
      href: "/canvas",
      title: "Canvas 기반 직접 구현",
      description: "HTML5 Canvas를 사용한 직접 렌더링 방식",
    },
    {
      href: "/svg",
      title: "SVG 기반 구현",
      description: "SVG 요소를 활용한 벡터 그래픽 방식",
    },
    {
      href: "/force-directed",
      title: "Force-directed Layout",
      description: "물리 시뮬레이션 기반 자동 레이아웃 알고리즘",
    },
    {
      href: "/d3",
      title: "D3.js 기반 구현",
      description: "D3.js 라이브러리를 활용한 고급 그래프 시각화",
    },
    {
      href: "/react-force-graph",
      title: "React Force Graph",
      description: "react-force-graph-2d 라이브러리를 활용한 전문 그래프 시각화",
    },
  ];

  return (
    <Container>
      <Title>그래프 뷰 구현 방식 비교</Title>
      <Subtitle>
        동일한 데이터를 다양한 방식으로 시각화하여 각 구현 방식의
        장단점을 비교·분석합니다
      </Subtitle>
      <ButtonGrid>
        {graphViewOptions.map((option) => (
          <Button key={option.href} href={option.href}>
            <ButtonTitle>{option.title}</ButtonTitle>
            <ButtonDescription>{option.description}</ButtonDescription>
          </Button>
        ))}
      </ButtonGrid>
    </Container>
  );
}
