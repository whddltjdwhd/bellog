"use client";

import type { CodeBlock } from "notion-types";
import { getBlockTitle } from "notion-utils";
import { useNotionContext } from "react-notion-x";
import { Code } from "react-notion-x/build/third-party/code";
import CopyCodeButton from "@/components/posts/CopyCodeButton";
import { resolveCodeLanguage } from "@/lib/code-language";
import "./code-theme.css";

interface PostCodeProps {
  block: CodeBlock;
  className?: string;
}

export default function PostCode({ block, className }: PostCodeProps) {
  const { recordMap } = useNotionContext();
  const source = getBlockTitle(block, recordMap);
  const language = resolveCodeLanguage(
    block.properties?.language?.[0]?.[0],
    source
  );

  return (
    <div className="post-code">
      <CopyCodeButton text={source} />
      <Code
        block={{
          ...block,
          properties: { ...block.properties, language: [[language]] },
        }}
        className={className}
      />
    </div>
  );
}
