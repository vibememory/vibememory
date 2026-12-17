import type { Metadata } from "next";
import { AgentSupportMatrix } from "@/components/AgentSupportMatrix";
import { LegacyPage } from "@/components/LegacyPage";
import { SeoJsonLd } from "@/components/SeoJsonLd";
import { SurfaceCapabilityGuide } from "@/components/SurfaceCapabilityGuide";
import { legacyDocument } from "@/lib/legacy";

const description =
  "Claude Code, Codex, Grok Build 등 여러 AI 에이전트가 결정, 근거, 진행 상태를 저장하고 이어받도록 연결합니다. MCP, Skill, Rust CLI와 self-hosting을 지원하며 서버에서 LLM을 호출하지 않습니다.";

export const metadata: Metadata = {
  title: { absolute: "Vibe Memory — AI 에이전트용 공유 상태·기억 인프라" },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Vibe Memory",
    locale: "ko_KR",
    title: "Vibe Memory — Shared state and memory for AI agents",
    description,
    images: [
      {
        url: "/assets/og-vibe-memory-v3.png",
        width: 1200,
        height: 630,
        alt: "Decisions, evidence, and next actions shared across AI agents",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Vibe Memory — Shared state and memory for AI agents",
    description,
    images: ["/assets/og-vibe-memory-v3.png"],
  },
};

export default function Home() {
  const page = legacyDocument("index");
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://vibememory.io/#organization",
        name: "Vibe Memory",
        url: "https://vibememory.io/",
        logo: {
          "@type": "ImageObject",
          url: "https://vibememory.io/assets/favicon.svg",
        },
        sameAs: ["https://github.com/vibememory"],
      },
      {
        "@type": "WebSite",
        "@id": "https://vibememory.io/#website",
        name: "Vibe Memory",
        alternateName: "VibeMemory",
        url: "https://vibememory.io/",
        description,
        inLanguage: ["ko", "en", "zh", "ja", "es", "vi", "th"],
        publisher: { "@id": "https://vibememory.io/#organization" },
      },
      {
        "@type": "SoftwareApplication",
        "@id": "https://vibememory.io/#software",
        name: "Vibe Memory",
        url: "https://vibememory.io/",
        description,
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Web, Linux, macOS, Windows",
        softwareVersion: "0.39.0",
        isAccessibleForFree: true,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        image: "https://vibememory.io/assets/og-vibe-memory-v3.png",
        downloadUrl: "https://vibememory.io/downloads/vibe-memory-skill.zip",
        codeRepository: "https://github.com/vibememory/vibememory",
        featureList: [
          "Shared memory across AI agents",
          "MCP and agent Skill integrations",
          "Agent-authored entities and relationship graph",
          "Keyword-only local embeddings",
          "Byte-stream file storage",
          "Self-hosted deployment",
        ],
        publisher: { "@id": "https://vibememory.io/#organization" },
      },
    ],
  };
  return (
    <>
      <SeoJsonLd data={jsonLd} />
      <link rel="stylesheet" href="/assets/deck.css?v=20261111-deck-1" />
      <LegacyPage
        {...page}
        scripts={["/assets/app.js", "/assets/deck.js"]}
        slot={{ marker: "<!-- AGENT_SUPPORT_MATRIX -->", node: <><SurfaceCapabilityGuide /><AgentSupportMatrix /></> }}
      />
    </>
  );
}
