"use client";

import { useEffect, useRef, useState } from "react";

interface MermaidProps {
  chart: string;
}

declare global {
  interface Window {
    mermaid?: {
      initialize: (config: any) => void;
      run: (options: { nodes: HTMLElement[] }) => Promise<void>;
    };
  }
}

export function Mermaid({ chart }: MermaidProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!chart || chart.trim() === '') {
      setError("No chart content provided");
      setIsLoading(false);
      return;
    }
  }, [chart]);

  useEffect(() => {
    if (!ref.current || !chart || chart.trim() === '') return;

    const loadMermaid = async () => {
      try {
        // Wait for Mermaid to be available (either from CDN or import)
        let mermaid: typeof window.mermaid;
        let attempts = 0;
        const maxAttempts = 50; // 5 seconds max wait
        
        while (attempts < maxAttempts) {
          if (typeof window !== 'undefined' && (window as any).mermaid) {
            mermaid = (window as any).mermaid;
            break;
          }
          await new Promise(resolve => setTimeout(resolve, 100));
          attempts++;
        }
        
        // If CDN didn't load, try dynamic import
        if (!mermaid) {
          try {
            const mermaidModule = await import("mermaid");
            mermaid = mermaidModule.default;
          } catch (importError) {
            throw new Error("Mermaid library not available");
          }
        }
        
        if (!mermaid) {
          throw new Error("Mermaid library not available");
        }
        
        const id = `mermaid-${Math.random().toString(36).substring(2, 11)}`;
        const config = {
          startOnLoad: false,
          theme: "default" as const,
          securityLevel: "loose" as const,
        };
        
        mermaid.initialize(config);
        
        if (!ref.current) return;
        
        // Set up the element for Mermaid
        ref.current.innerHTML = "";
        ref.current.className = "mermaid my-8 flex justify-center";
        ref.current.id = id;
        ref.current.textContent = chart.trim();
        
        // Render the diagram
        await mermaid.run({
          nodes: [ref.current],
        });
        
        setIsLoading(false);
      } catch (error) {
        console.error("Mermaid rendering error:", error);
        setError(error instanceof Error ? error.message : "Failed to render diagram");
        setIsLoading(false);
      }
    };

    loadMermaid();
  }, [chart]);

  if (error) {
    return (
      <div className="my-8 p-4 border border-destructive rounded-lg bg-destructive/10">
        <p className="text-sm text-destructive">Error rendering diagram: {error}</p>
        <pre className="mt-2 text-xs text-muted-foreground whitespace-pre-wrap">{chart}</pre>
      </div>
    );
  }

  return (
    <div className="my-8">
      {isLoading && (
        <div className="flex items-center justify-center p-8 border rounded-lg bg-muted/50">
          <p className="text-sm text-muted-foreground">Loading diagram...</p>
        </div>
      )}
      <div ref={ref} className={isLoading ? "hidden" : ""} />
    </div>
  );
}

