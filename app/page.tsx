import fs from "fs";
import path from "path";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function Home() {
  const content = fs.readFileSync(
    path.join(process.cwd(), "content", "spec.md"),
    "utf-8"
  );

  return (
    <main className="mx-auto max-w-3xl px-6 py-12 md:px-8 md:py-16">
      <article className="prose prose-slate prose-base md:prose-lg max-w-none prose-headings:font-bold prose-h1:text-3xl md:prose-h1:text-4xl prose-h2:mt-12 prose-h2:border-b prose-h2:border-slate-200 prose-h2:pb-2 prose-a:text-blue-600 prose-table:text-sm">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
      </article>
      <footer className="mt-16 border-t border-slate-200 pt-6 text-sm text-slate-500">
        Airbridge × Athler · 이 문서는 실시간으로 업데이트됩니다.
      </footer>
    </main>
  );
}
