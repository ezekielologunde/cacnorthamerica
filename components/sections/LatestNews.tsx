import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { POSTS, isArchivePost, badgeTextColor, type BlogPost } from "@/lib/blog";
import { homeNews, postPicture } from "@/lib/homePage";
import "./home-mobile.css";

function NewsCard({ p, delay }: { p: BlogPost; delay: number }) {
  const pic = postPicture(p);
  const featured = false;
  return (
    <Reveal delay={delay}>
      <Link href={p.href ?? `/blog/${p.slug}`} className="card-lift" style={{ textDecoration: "none", color: "inherit", background: "var(--paper)", borderRadius: 24, overflow: "hidden", boxShadow: "0 10px 26px rgba(18,20,30,.06)", display: "flex", flexDirection: "column", height: "100%" }}>
        <div className="hm-news-media" style={{
          position: "relative", aspectRatio: "16 / 10",
          ...(pic ? { backgroundImage: `url(${pic.url})`, backgroundSize: "cover", backgroundPosition: "center 6%" } : { background: p.accent }),
        }}>
          <span style={{
            position: "absolute", top: 14, left: 14,
            background: p.categoryColor, color: badgeTextColor(p.categoryColor),
            fontWeight: 800, fontSize: featured ? 12.5 : 11.5, padding: featured ? "7px 16px" : "6px 14px", borderRadius: 999, letterSpacing: ".3px",
            boxShadow: "0 6px 16px rgba(18,20,30,.2)",
          }}>
            {p.category}
          </span>
        </div>
        <div className="hm-news-body" style={{ padding: featured ? 32 : 26, display: "flex", flexDirection: "column", flex: 1, gap: featured ? 14 : 12 }}>
          <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: featured ? "clamp(22px,2.2vw,28px)" : 20, letterSpacing: "-.3px", lineHeight: 1.2, margin: 0, textWrap: "balance" }}>{p.title}</h3>
          <p style={{
            fontSize: featured ? 15.5 : 14, color: "var(--ink-soft)", lineHeight: 1.65, margin: 0, flex: 1,
            display: "-webkit-box", WebkitLineClamp: featured ? 3 : 2, WebkitBoxOrient: "vertical", overflow: "hidden",
          }}>{p.excerpt}</p>
          <div style={{ fontSize: featured ? 13.5 : 12.5, color: "var(--ink-soft)", display: "flex", justifyContent: "space-between" }}>
            <span>{p.date}</span><span>{p.readTime}</span>
          </div>
        </div>
      </Link>
    </Reveal>
  );
}

/** `posts` is every published post (static + /admin/blog, see
 *  lib/blogPosts.ts); the static POSTS alone are the fallback. */
export function LatestNews({ posts: allPosts = POSTS }: { posts?: readonly BlogPost[] } = {}) {
  const { withPicture: cards, more: titles } = homeNews(allPosts.filter((p) => !isArchivePost(p)));

  return (
    <section className="hm-section" style={{ background: "var(--cream)", padding: "clamp(70px,9vw,120px) clamp(20px,5vw,64px)" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <Reveal className="hm-head" style={{ marginBottom: 46, display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 20 }}>
          <div>
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(36px,5vw,68px)", letterSpacing: "-1.5px", margin: "0", lineHeight: 1 }}>Latest News</h2>
          </div>
          <Link href="/blog" className="press hm-link" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 700, fontSize: 15, color: "var(--red)", textDecoration: "none" }}>
            All posts <span aria-hidden style={{ fontSize: 17 }}>→</span>
          </Link>
        </Reveal>

        <div className="r3" style={{ gap: 22 }}>
          {cards.map((p, i) => <NewsCard key={p.slug} p={p} delay={i * 80} />)}
        </div>
        <ul style={{ listStyle: "none", padding: 0, margin: "26px 0 0" }}>
          {titles.map((p) => (
            <li key={p.slug} style={{ borderTop: "1px solid var(--line)" }}>
              <Link href={p.href ?? `/blog/${p.slug}`} style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 8, minHeight: 44, padding: "14px 0", color: "var(--ink)", fontWeight: 700, textDecoration: "none" }}>
                <span>{p.title}</span><span style={{ color: "var(--ink-soft)", fontWeight: 400 }}>{p.date}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/blog" className="press hm-only-sm hm-btn-block" style={{ marginTop: 22, alignItems: "center", minHeight: 44, fontWeight: 800, fontSize: 16, color: "var(--red)", textDecoration: "none", border: "1.5px solid var(--red)", borderRadius: 999 }}>
          See all news <span aria-hidden style={{ marginLeft: 8 }}>→</span>
        </Link>
      </div>
    </section>
  );
}
