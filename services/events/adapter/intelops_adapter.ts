// Events Intelligence Adapter — bridges WorldMonitor into IntelOps Kafka.

const WORLDMONITOR_URL = process.env.WORLDMONITOR_URL || "http://localhost:8003";

interface WorldMonitorArticle {
  id: string;
  title: string;
  description: string;
  category: string;
  sentiment: number;
  source: string;
}

export async function fetchArticles(): Promise<WorldMonitorArticle[]> {
  try {
    const res = await fetch(`${WORLDMONITOR_URL}/api/articles`);
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export function transformToKafkaSchema(article: WorldMonitorArticle) {
  const signals: string[] = [];
  const title = (article.title + " " + article.description).toLowerCase();
  if (title.includes("cyber")) signals.push("cyber");
  if (title.includes("military") || title.includes("naval")) signals.push("military");
  if (title.includes("infrastructure") || title.includes("grid")) signals.push("infrastructure");
  if (title.includes("earthquake") || title.includes("disaster")) signals.push("disaster");
  if (title.includes("escalation") || title.includes("tension")) signals.push("escalation");

  return {
    domain: "events",
    source: article.source || "worldmonitor",
    event_type: "news_article",
    article_id: article.id,
    title: article.title,
    signals,
    sentiment: article.sentiment,
    category: article.category,
  };
}
