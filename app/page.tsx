import { Sidebar } from "@/components/sidebar";
import { Search } from "@/components/search";
import { getDocsTree } from "@/lib/get-docs-tree";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import { Mermaid } from "@/components/mermaid";

export const dynamic = "force-static";

function getFirstDocSlug(tree: ReturnType<typeof getDocsTree>): string {
  // First, look for root-level files
  for (const item of tree) {
    if (item.type === "file") {
      return item.slug;
    }
  }
  
  // If no root-level files, look for the first file in folders
  for (const item of tree) {
    if (item.type === "folder" && item.children.length > 0) {
      return item.children[0].slug;
    }
  }
  
  return "index";
}

export default function Home() {
  const tree = getDocsTree();
  const firstDoc = getFirstDocSlug(tree);
  
  const file = path.join(process.cwd(), "docs", firstDoc + ".mdx");
  const raw = fs.readFileSync(file, "utf8");
  const { content } = matter(raw);

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 border-r bg-muted/20 hidden md:flex flex-col">
        <div className="p-4">
          <Search />
        </div>
        <Separator />
        <ScrollArea className="flex-1 p-4">
          <Sidebar tree={tree} />
        </ScrollArea>
      </aside>
      <main className="flex-1 p-6 max-w-3xl">
        <article className="prose prose-slate dark:prose-invert max-w-none">
          <MDXRemote 
            source={content}
            components={{
              code: ({ children, className, ...props }: { children?: React.ReactNode; className?: string; [key: string]: unknown }) => {
                if (className?.includes('language-mermaid')) {
                  // Extract code content from various MDX structures
                  const extractCode = (node: unknown): string => {
                    if (typeof node === 'string') {
                      return node;
                    }
                    if (Array.isArray(node)) {
                      return node.map(extractCode).join('');
                    }
                    if (node && typeof node === 'object') {
                      const obj = node as Record<string, unknown>;
                      if (obj.props && typeof obj.props === 'object') {
                        const props = obj.props as Record<string, unknown>;
                        if (props.children) {
                          return extractCode(props.children);
                        }
                      }
                      if (obj.children) {
                        return extractCode(obj.children);
                      }
                    }
                    return '';
                  };
                  
                  const codeContent = extractCode(children).trim();
                  if (!codeContent) {
                    console.warn('Mermaid code block is empty');
                    return <code className={className} {...props}>{children}</code>;
                  }
                  return <Mermaid chart={codeContent} />;
                }
                return <code className={className} {...props}>{children}</code>;
              },
            }}
            options={{
              mdxOptions: {
                remarkPlugins: [remarkGfm, remarkMath],
                rehypePlugins: [
                  [rehypeRaw, { passThrough: ['mdxJsxTextElement', 'mdxJsxFlowElement'] }],
                  rehypeKatex,
                ],
              },
            }}
          />
        </article>
      </main>
    </div>
  );
}
