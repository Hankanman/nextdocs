"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { DocsTreeItem } from "@/lib/get-docs-tree";

export function Sidebar({ tree }: { tree: DocsTreeItem[] }) {
  const pathname = usePathname();

  return (
    <div className="space-y-2">
      {tree.map((item, i) => (
        <Node key={i} item={item} pathname={pathname} />
      ))}
    </div>
  );
}

function Node({ item, pathname }: { item: DocsTreeItem; pathname: string }) {
  if (item.type === "folder") {
    return (
      <div>
        <div className="text-xs uppercase font-medium text-muted-foreground mb-1">
          {item.name}
        </div>
        <div className="ml-2 space-y-1">
          {item.children.map((c, i) => (
            <Node key={i} item={c} pathname={pathname} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <Link
      href={`/${item.slug}`}
      className={cn(
        "block px-2 py-1 rounded hover:bg-muted text-sm",
        pathname === `/${item.slug}` && "bg-muted font-medium"
      )}
    >
      {item.title}
    </Link>
  );
}
