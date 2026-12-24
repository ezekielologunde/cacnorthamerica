import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { POSTS, isArchivePost, badgeTextColor, type BlogPost } from "@/lib/blog";
import { homeNews, postPicture, shortTitle } from "@/lib/homePage";
import "./home-mobile.css";

function NewsTile({ p, lead }: { p: BlogPost; lead?: boolean }) {
  // The lead tile is large, so a video post asks for the full-size still and
  // falls back to the small one underneath if YouTube has no full-size file.
  const small = postPicture(p)?.url;
  const layers = lead && !p.image && p.video
    ? `url(https://i.ytimg.com/vi/${p.video.id}/maxresdefault.jpg), url(${small})`
    : small && `url(${small})`;
  return (
    <Link href={p.href ?? `/blog/${p.slug}`} className="news-tile" data-lead={lead || undefined}>
      <span aria-hidden className="news-tile-picture" style={layers ? { backgroundImage: layers } : { background: p.accent }} />
      <span className="news-tile-words">
        <span className="news-tile-tag" style={{ background: p.categoryColor, color: badgeTextColor(p.categoryColor) }}>{p.category}</span>
        <h3>{shortTitle(p.title)}</h3>
        <span className="news-tile-date">{p.date}</span>
      </span>
    </Link>
  );
}

/** `posts` is every published post (static + /admin/blog, see
 *  lib/blogPosts.ts); the static POSTS alone are the fallback. */
export function LatestNews({ posts: allPosts = POSTS }: { posts?: readonly BlogPost[] } = {}) {
  const { withPicture: tiles, more: titles } = homeNews(allPosts.filter((p) => !isArchivePost(p)), 3, 4);

  return (
    <section className="hm-section" style={{ background: "var(--cream)", padding: "clamp(70px,9vw,120px) clamp(20px,5vw,64px)" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <Reveal className="hm-head" style={{ marginBottom: 46, display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 20 }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(36px,5vw,68px)", letterSpacing: "-1.5px", margin: 0, lineHeight: 1 }}>Latest News</h2>
          <Link href="/blog" className="press hm-link" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 700, fontSize: 15, color: "var(--red)", textDecoration: "none" }}>
            All posts <span aria-hidden style={{ fontSize: 17 }}>→</span>
          </Link>
        </Reveal>

        <Reveal className="news-tiles">
          {tiles.map((p, i) => <NewsTile key={p.slug} p={p} lead={i === 0} />)}
        </Reveal>
        <Reveal className="news-small">
          {titles.map((p) => <NewsTile key={p.slug} p={p} />)}
        </Reveal>
        <Link href="/blog" className="press hm-only-sm hm-btn-block" style={{ marginTop: 22, alignItems: "center", minHeight: 44, fontWeight: 800, fontSize: 16, color: "var(--red)", textDecoration: "none", border: "1.5px solid var(--red)", borderRadius: 999 }}>
          See all news <span aria-hidden style={{ marginLeft: 8 }}>→</span>
        </Link>
      </div>
    </section>
  );
}
