import { Contours } from "./Contours";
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
      <header className="portfolio-surface" data-enter="">
        <Contours />
        <div className="editorial-container writing-intro">
          <div>
            <p className="writing-kicker">Writing / Richard Winner Duvor</p>
            <h1>
              Security <em>field notes.</em>
            </h1>
          </div>
          <p>Notes from my security labs. I walk through the question, the test and the evidence behind each result.</p>
        </div>
      </header>
      <div className="editorial-container">
        <ul className="writing-list">
          {articles.map((article) => (
            <li key={article.slug}>
              <time dateTime={article.date}>{formatWritingDate(article.date)}</time>
              <div>
                <h2>
                  <Link href={`/writing/${article.slug}`}>{article.title}</Link>
                </h2>
                <p>{article.description}</p>
                <span className="writing-action" aria-hidden="true">
                  Read article →
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
