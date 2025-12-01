import { Sidebar } from "@/components/sidebar";
import { Search } from "@/components/search";
import { getDocsTree } from "@/lib/get-docs-tree";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { ReactNode } from "react";

export const dynamic = "force-static";

export default function DocsLayout({ children }: { children: ReactNode }) {
  const tree = getDocsTree();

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
      <main className="flex-1 p-6 max-w-3xl">{children}</main>
    </div>
  );
}
