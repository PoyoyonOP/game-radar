import Parser from "rss-parser";
import { NextResponse } from "next/server";

export const revalidate = 900;
const parser = new Parser({ timeout: 12000, headers: { "User-Agent": "GameRadar/1.0 (+news aggregator)" } });

const FEEDS = [
  { name: "PC Gamer", url: "https://www.pcgamer.com/rss/", category: "PC GAMING" },
  { name: "Rock Paper Shotgun", url: "https://www.rockpapershotgun.com/feed", category: "PC GAMING" },
  { name: "Steam News", url: "https://store.steampowered.com/feeds/news.xml", category: "STEAM" }
];

function clean(value = "") {
  return value.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
}
function summaryFrom(item: any) {
  const raw = clean(item.contentSnippet || item.content || item.summary || "");
  if (!raw) return "記事の詳細は配信元で確認できます。";
  const sentences = raw.split(/(?<=[。.!?])\s+/).filter(Boolean);
  return sentences.slice(0, 2).join(" ").slice(0, 230) || raw.slice(0, 230);
}
export async function GET() {
  const results = await Promise.allSettled(FEEDS.map(async feed => {
    const parsed = await parser.parseURL(feed.url);
    return (parsed.items || []).slice(0, 18).map(item => ({
      id: `${feed.name}-${item.guid || item.link || item.title}`,
      title: clean(item.title || "タイトル未設定"),
      source: feed.name,
      category: feed.category,
      url: item.link || "",
      date: item.isoDate || item.pubDate || new Date().toISOString(),
      summary: summaryFrom(item)
    }));
  }));
  const news = results.flatMap(r => r.status === "fulfilled" ? r.value : []);
  news.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  return NextResponse.json({
    updatedAt: new Date().toISOString(),
    count: news.length,
    feeds: FEEDS.map(f => f.name),
    news
  }, { headers: { "Cache-Control": "s-maxage=900, stale-while-revalidate=3600" } });
}