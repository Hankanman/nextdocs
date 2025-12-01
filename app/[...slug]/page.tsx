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
export const dynamicParams = false;

function getAllMdxFiles(dir: string, baseDir: string = dir): Array<{ slug: string; filePath: string }> {
  const files: Array<{ slug: string; filePath: string }> = [];
  
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    
    if (entry.isDirectory()) {
      files.push(...getAllMdxFiles(fullPath, baseDir));
    } else if (entry.isFile() && entry.name.endsWith(".mdx")) {
      const relativePath = path.relative(baseDir, fullPath);
      const slug = relativePath.replace(/\.mdx$/, "").replace(/\\/g, "/");
      files.push({ slug, filePath: fullPath });
    }
  }
  
  return files;
}

export async function generateStaticParams() {
  const dir = path.join(process.cwd(), "docs");
  const files = getAllMdxFiles(dir);
  
  return files.map(({ slug }) => ({
    slug: slug.split("/")
  }));
}

export default async function DocPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const slugPath = slug.join("/");
  
  const file = path.join(process.cwd(), "docs", slugPath + ".mdx");
  const raw = fs.readFileSync(file, "utf8");

  const { content } = matter(raw);

  return (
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
  );
}
