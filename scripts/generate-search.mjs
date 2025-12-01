import fs from "fs";
import path from "path";
import MiniSearch from "minisearch";

function getAllMdxFiles(dir, baseDir = dir) {
  const files = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    
    if (entry.isDirectory()) {
      files.push(...getAllMdxFiles(fullPath, baseDir));
    } else if (entry.isFile() && entry.name.endsWith(".mdx")) {
      const relativePath = path.relative(baseDir, fullPath);
      const slug = relativePath.replace(/\.mdx$/, "").replace(/\\/g, "/");
      files.push({
        id: slug,
        text: fs.readFileSync(fullPath, "utf8")
      });
    }
  }
  
  return files;
}

const docsDir = "docs";
const docs = getAllMdxFiles(docsDir);

const mini = new MiniSearch({
  fields: ["text"],
  storeFields: ["id"]
});

mini.addAll(docs);

fs.mkdirSync("public", { recursive: true });
fs.writeFileSync("public/search-index.json", JSON.stringify(mini));
