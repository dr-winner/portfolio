import { Contours } from "@/components/site/Contours";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleMarkdown } from "@/components/site/ArticleMarkdown";
import { formatWritingDate } from "@/components/site/WritingIndex";
import { articleBody } from "@/content/article-bodies";
import { getPublishedWriteup, publishedWriteups } from "@/content/writeups";
import "../writing.css";

type Params = { slug: string };

export function generateStaticParams() {
  return publishedWriteups().map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const article = getPublishedWriteup(slug);
  if (!article || !articleBody(slug)) return {};
  return {
    title: article.title,
    description: article.description,
    alternates: { canonical: `/writing/${article.slug}` },
    openGraph: {
      type: "article", url: "/writing/" + slug,
      title: article.title,
      description: article.description,
      publishedTime: article.date,
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.description,
    },
  };
}

export default async function WritingArticlePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const article = getPublishedWriteup(slug);
  const body = article ? articleBody(slug) : null;
  if (!article || !body) notFound();

  return (
    <article className="writing-page">
      <header className="portfolio-surface" data-enter="">
        <Contours />
        <div className="editorial-container article-lead">
          <p className="writing-kicker">
            <Link href="/writing">← Writing</Link> / <time dateTime={article.date}>{formatWritingDate(article.date)}</time>
          </p>
          <h1>{article.title}</h1>
        </div>
      </header>
      <div className="editorial-container writing-article">
        <ArticleMarkdown source={body.replace(/^# [^\n]+\n/, "")} />
        <nav aria-label="Continue reading">
          <Link href="/writing">← All writing</Link>
          {article.caseSlug && <Link href={'/work/' + article.caseSlug}>Read the case study →</Link>}
        </nav>
      </div>
    </article>
  );
}
