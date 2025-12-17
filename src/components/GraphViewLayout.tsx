"use client";

import Link from "next/link";
import styled from "@emotion/styled";
import { ReactNode } from "react";
import { obsidianTheme } from "@/styles/obsidianTheme";

const Container = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: ${obsidianTheme.background};
  color: ${obsidianTheme.text};
`;

const Header = styled.header`
  background: ${obsidianTheme.backgroundSecondary};
  padding: 1rem 2rem;
  box-shadow: 0 2px 8px ${obsidianTheme.shadow};
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid ${obsidianTheme.border};
`;

const BackButton = styled(Link)`
  padding: 0.5rem 1rem;
  background: ${obsidianTheme.node.question.default};
  color: white;
  text-decoration: none;
  border-radius: 6px;
  font-size: 0.875rem;
  transition: all 0.2s ease;

  &:hover {
    background: ${obsidianTheme.node.question.hover};
    transform: translateY(-1px);
    box-shadow: 0 4px 8px ${obsidianTheme.shadow};
  }
`;

const Title = styled.h1`
  font-size: 1.5rem;
  font-weight: 600;
  color: ${obsidianTheme.text};
`;

const Content = styled.main`
  flex: 1;
  padding: 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  background: ${obsidianTheme.background};
`;

interface GraphViewLayoutProps {
  title: string;
  children: ReactNode;
}

export default function GraphViewLayout({
  title,
  children,
}: GraphViewLayoutProps) {
  return (
    <Container>
      <Header>
        <BackButton href="/">← 메인으로</BackButton>
        <Title>{title}</Title>
        <div style={{ width: "100px" }} /> {/* Spacer for centering */}
      </Header>
      <Content>{children}</Content>
    </Container>
  );
}
