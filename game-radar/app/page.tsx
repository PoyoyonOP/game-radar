"use client";
import { useCallback, useEffect, useMemo, useState } from "react";

type Story = { id:string; title:string; source:string; category:string; url:string; date:string; summary:string };
type Payload = { updatedAt:string; count:number; feeds:string[]; news:Story[] };
const filters = ["すべて", "新作・発売", "アップデート", "Steam", "業界ニュース"];
function classify(s: Story) {
  const t = (s.title + " " + s.summary).toLowerCase();
  if (/steam/.test(s.source.toLowerCase())) return "Steam";
  if (/release|launch|発売|リリース|early access/.test(t)) return "新作・発売";
  if (/update|patch|アップデート|hotfix/.test(t)) return "アップデート";
  if (/studio|developer|industry|acquisition|開発|買収/.test(t)) return "業界ニュース";
  return "PC GAMING";
}
function timeAgo(value:string) {
  const diff = Math.max(0, Date.now() - new Date(value).getTime());
  const h = Math.floor(diff / 3600000);
  if (h < 1) return "1時間以内";
  if (h < 24) return `${h}時間前`;
  return `${Math.floor(h/24)}日前`;
}
export default function Home() {
  const [data, setData] = useState<Payload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("すべて");
  const [query, setQuery] = useState("");
  const [lastChecked, setLastChecked] = useState("");
  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/news", { cache: "no-store" });
      if (!res.ok) throw new Error("ニュースを取得できませんでした");
      const json = await res.json();
      setData(json); setLastChecked(new Date().toISOString()); setError("");
    } catch (e) { setError(e instanceof Error ? e.message : "読み込みエラー"); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); const timer = setInterval(load, 5 * 60 * 1000); return () => clearInterval(timer); }, [load]);
  const stories = useMemo(() => (data?.news || []).filter(s => {
    const category = classify(s);
    const matchesFilter = filter === "すべて" || category === filter;
    const q = query.toLowerCase();
    return matchesFilter && (!q || `${s.title} ${s.summary} ${s.source}`.toLowerCase().includes(q));
  }), [data, filter, query]);
  return <main className="shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark">G</span><span>GAME<span className="accent">RADAR</span><small>PC GAMING INTELLIGENCE</small></span></a>
      <div className="top-right"><span className="live-dot"/> LIVE FEED <span className="divider">/</span><span>日本語ダイジェスト</span></div>
    </header>
    <section className="hero">
      <div className="hero-copy">
        <div className="eyebrow"><span/> THE DAILY PC GAMING BRIEF</div>
        <h1>ゲームの「今」を、<br/><em>見逃さない。</em></h1>
        <p>世界のPCゲームニュースを自動収集。重要な情報をまとめて、素早くチェック。</p>
        <div className="hero-meta"><span><b>●</b> 自動更新</span><span>RSSニュースソース</span><span>5分ごとに再確認</span></div>
      </div>
      <div className="hero-art"><div className="orb orb-one"/><div className="orb orb-two"/><div className="art-grid"/><div className="art-label">GAMING<br/>INTEL<span>_</span></div><div className="art-ring"/></div>
    </section>
    <section className="status-row">
      <div className="status-card"><span className="status-icon">◈</span><div><small>収集記事</small><strong>{data?.count ?? "—"}<i> ARTICLES</i></strong></div></div>
      <div className="status-card"><span className="status-icon">⌁</span><div><small>情報ソース</small><strong>{data?.feeds.length ?? 3}<i> SOURCES</i></strong></div></div>
      <div className="status-card"><span className="status-icon">◷</span><div><small>最終確認</small><strong className="small-strong">{lastChecked ? new Date(lastChecked).toLocaleTimeString("ja-JP", {hour:"2-digit",minute:"2-digit"}) : "確認中"}</strong></div></div>
      <button className="refresh" onClick={load} disabled={loading}>↻ <span>{loading ? "更新中" : "今すぐ更新"}</span></button>
    </section>
    <section className="news-section">
      <div className="section-heading"><div><div className="eyebrow">LATEST INTELLIGENCE</div><h2>最新ニュース<span className="heading-dot">.</span></h2></div><div className="result-count">{stories.length} RESULTS</div></div>
      <div className="toolbar">
        <div className="filters">{filters.map(f=><button key={f} onClick={()=>setFilter(f)} className={filter===f?"filter active":"filter"}>{f}</button>)}</div>
        <label className="search">⌕ <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="ニュースを検索..."/></label>
      </div>
      {error && <div className="notice">取得エラー：{error}。時間をおいて再読み込みしてください。</div>}
      {loading && !data && <div className="empty">ニュースを読み込んでいます...</div>}
      {!loading && stories.length===0 && <div className="empty">該当するニュースがありません。フィルターを変更してください。</div>}
      <div className="news-grid">{stories.map((s,i)=><article className="news-card" key={s.id}>
        <div className="card-top"><span className="category">{classify(s)}</span><span className="time">{timeAgo(s.date)}</span></div>
        <h3>{s.title}</h3><p>{s.summary}</p>
        <div className="card-bottom"><span className="source">{s.source}</span>{s.url ? <a href={s.url} target="_blank" rel="noreferrer">記事を読む <b>↗</b></a> : <span/>}</div>
      </article>)}</div>
    </section>
    <footer><a className="brand footer-brand" href="#"><span className="brand-mark">G</span><span>GAME<span className="accent">RADAR</span></span></a><span>情報は各配信元のRSSを利用しています。</span><span>© 2026 GAME RADAR</span></footer>
  </main>;
}