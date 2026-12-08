import Link from "next/link";
import { publishedWriteups } from "@/content/writeups";

export function formatWritingDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function WritingIndex() {
  const articles = publishedWriteups();

  return (
    <div className="writing-page">
      <div className="editorial-container">
        <header>
          <h1>Writing</h1>
        </header>
        <ul className="writing-list">
          {articles.map((article) => (
            <li key={article.slug}>
              <time dateTime={article.date}>{formatWritingDate(article.date)}</time>
              <h2>
                <Link href={`/writing/${article.slug}`}>{article.title}</Link>
              </h2>
              <p>{article.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
