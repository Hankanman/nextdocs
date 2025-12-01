import fs from "fs";
import path from "path";

export type DocsTreeItem = 
  | {
      type: "folder";
      name: string;
      children: Array<{
        type: "file";
        title: string;
        slug: string;
      }>;
    }
  | {
      type: "file";
      title: string;
      slug: string;
    };

export function getDocsTree(): DocsTreeItem[] {
  const root = path.join(process.cwd(), "docs");
  const files: Array<{ type: "file"; title: string; slug: string }> = [];
  const folders: Array<{ type: "folder"; name: string; children: Array<{ type: "file"; title: string; slug: string }> }> = [];

  const entries = fs.readdirSync(root);

  for (const file of entries) {
    const full = path.join(root, file);

    if (fs.statSync(full).isDirectory()) {
      const children = fs.readdirSync(full)
        .filter((child) => child.endsWith(".mdx"))
        .map((child) => ({
          type: "file" as const,
          title: child.replace(".mdx", ""),
          slug: `${file}/${child.replace(".mdx", "")}`
        }))
        .sort((a, b) => a.title.localeCompare(b.title));

      folders.push({
        type: "folder" as const,
        name: file,
        children
      });
    } else if (file.endsWith(".mdx")) {
      files.push({
        type: "file" as const,
        title: file.replace(".mdx", ""),
        slug: file.replace(".mdx", "")
      });
    }
  }

  // Sort root files: index first (if exists), then alphabetically
  files.sort((a, b) => {
    if (a.slug === "index") return -1;
    if (b.slug === "index") return 1;
    return a.title.localeCompare(b.title);
  });

  // Sort folders alphabetically by name
  folders.sort((a, b) => a.name.localeCompare(b.name));

  // Return root files first, then folders
  return [...files, ...folders] as DocsTreeItem[];
}
