"use client";

import "katex/dist/katex.min.css";
import { code } from "@streamdown/code";
import { math } from "@streamdown/math";
import { mermaid } from "@streamdown/mermaid";
import { Streamdown } from "streamdown";
import { StreamingCursor } from "@/components/dashboard/chat/streaming-cursor";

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
      className="nx-markdown max-w-none text-[14.5px] leading-[1.7] text-nx-text-primary [&_a]:text-nx-accent [&_a]:underline [&_a]:underline-offset-2 [&_code:not(pre_code)]:rounded-md [&_code:not(pre_code)]:bg-nx-surface-elevated/80 [&_code:not(pre_code)]:px-1.5 [&_code:not(pre_code)]:py-0.5 [&_code:not(pre_code)]:font-mono [&_code:not(pre_code)]:text-[12.5px] [&_h1]:mb-2.5 [&_h1]:mt-4 [&_h1]:font-heading [&_h1]:text-lg [&_h1]:font-semibold [&_h1]:tracking-tight [&_h2]:mb-2 [&_h2]:mt-3.5 [&_h2]:font-heading [&_h2]:text-base [&_h2]:font-semibold [&_h2]:tracking-tight [&_h3]:mb-1.5 [&_h3]:mt-3 [&_h3]:font-heading [&_h3]:text-[14.5px] [&_h3]:font-semibold [&_li]:my-1 [&_ol]:my-2.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-2 [&_pre]:my-3 [&_pre]:overflow-x-auto [&_table]:my-3.5 [&_table]:w-full [&_table]:border-collapse [&_table]:overflow-hidden [&_table]:rounded-xl [&_td]:border [&_td]:border-nx-border/65 [&_td]:px-3 [&_td]:py-2 [&_td]:text-[12.5px] [&_th]:border [&_th]:border-nx-border/65 [&_th]:bg-nx-surface/80 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:text-[12px] [&_th]:font-semibold [&_ul]:my-2.5 [&_ul]:list-disc [&_ul]:pl-5"
    >
      <Streamdown
        plugins={{ code, math, mermaid }}
        shikiTheme={["github-light", "github-dark"]}
        isAnimating={isStreaming}
        controls={{ code: true, table: true, mermaid: true }}
      >
        {content}
      </Streamdown>
      <StreamingCursor active={isStreaming} />
    </div>
  );
}
