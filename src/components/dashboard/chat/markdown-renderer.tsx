"use client";

import "katex/dist/katex.min.css";
import { code } from "@streamdown/code";
import { math } from "@streamdown/math";
import { mermaid } from "@streamdown/mermaid";
import { Streamdown } from "streamdown";

interface MarkdownRendererProps {
  content: string;
  isStreaming?: boolean;
}

export function MarkdownRenderer({
  content,
  isStreaming = false,
}: MarkdownRendererProps) {
  return (
    <div
      data-testid="nx-markdown-renderer"
      className="nx-markdown prose-sm max-w-none text-[13.5px] leading-[1.65] text-nx-text-primary [&_a]:text-nx-accent [&_a]:underline [&_code]:rounded [&_code]:bg-nx-surface-elevated/80 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[12px] [&_h1]:mb-2 [&_h1]:mt-3 [&_h1]:font-heading [&_h1]:text-lg [&_h1]:font-semibold [&_h2]:mb-2 [&_h2]:mt-3 [&_h2]:font-heading [&_h2]:text-base [&_h2]:font-semibold [&_h3]:mb-1.5 [&_h3]:mt-2.5 [&_h3]:font-heading [&_h3]:text-[14px] [&_h3]:font-semibold [&_li]:my-0.5 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-1.5 [&_pre]:my-2.5 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:border [&_pre]:border-nx-border-strong/70 [&_table]:my-3 [&_table]:w-full [&_table]:border-collapse [&_table]:overflow-hidden [&_table]:rounded-xl [&_td]:border [&_td]:border-nx-border/70 [&_td]:px-3 [&_td]:py-1.5 [&_td]:text-[12px] [&_th]:border [&_th]:border-nx-border/70 [&_th]:bg-nx-surface-elevated/70 [&_th]:px-3 [&_th]:py-1.5 [&_th]:text-left [&_th]:text-[11.5px] [&_th]:font-semibold [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5"
    >
      <Streamdown
        plugins={{ code, math, mermaid }}
        shikiTheme={["github-light", "github-dark"]}
        isAnimating={isStreaming}
        controls={{ code: true, table: true, mermaid: true }}
      >
        {content}
      </Streamdown>
    </div>
  );
}
