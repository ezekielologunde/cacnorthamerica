'use client';

import RegionName from '@/components/ui/RegionName';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useSyncExternalStore, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { Reveal } from '@/components/ui/Reveal';
import { InstagramIcon, TikTokIcon, XIcon, YoutubeIcon } from '@/components/ui/SocialIcons';
import { haptic } from '@/lib/haptics';
import { Phone, Mail, MapPin, ArrowUp, ArrowRight } from 'lucide-react';
import { NewsletterForm } from '@/components/sections/NewsletterForm';
import { navGroups, linksFor, navText, isExternalHref, conventionCtaHref, nextConvention, FOOTER_LEGAL, type NavText } from '@/lib/nav';
import { dateRangeLabel } from '@/lib/conventions';
import { pilgrimageCta } from '@/lib/pilgrimages';
import { SITE } from '@/lib/site';
import { CACNA_X_URL, youthSocialLinks, type SocialPlatform } from '@/lib/youthSocials';
import '@/components/navigation/chrome-mobile.css';

// The directory columns are the header's sections (lib/nav.ts), so a page
// added to the site's navigation shows up in both places. The footer also
// lists the sections and one-off events the header leaves out.
const groups = navGroups();

// Contact details come only from SITE (lib/site.ts).
const telDigits = SITE.telephone.replace(/[^\d+]/g, '');
const telDisplay = SITE.telephone.replace(/^\+1-(\d{3})-(\d{3})-(\d{4})$/, '($1) $2-$3');
const fullAddress = `${SITE.address.street}, ${SITE.address.city}, ${SITE.address.region} ${SITE.address.postalCode}`;
const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`;

const ICONS: Record<SocialPlatform | 'youtube', ReactNode> = {
  youtube: <YoutubeIcon size={18} />,
  instagram: <InstagramIcon size={18} />,
  tiktok: <TikTokIcon size={17} />,
  x: <XIcon size={16} />,
  whatsapp: null,
};

// CACNA's own accounts: YouTube and Instagram from SITE.sameAs, plus the main
// X account. sameAs lists X too, so it is skipped here and added once below.
const cacnaSocials: { platform: SocialPlatform | 'youtube'; href: string; label: string }[] = [
  ...SITE.sameAs.filter(href => href !== CACNA_X_URL).map(href => (href.includes('youtube')
    ? { platform: 'youtube' as const, href, label: 'YouTube' }
    : { platform: 'instagram' as const, href, label: 'Instagram' })),
  { platform: 'x', href: CACNA_X_URL, label: 'X @christ_north' },
];
const PLATFORM_NAME: Record<SocialPlatform, string> = { instagram: 'Instagram', tiktok: 'TikTok', x: 'X', whatsapp: 'WhatsApp' };
const youthSocials = youthSocialLinks()
  .filter(l => l.owner === 'youth' && (l.platform === 'instagram' || l.platform === 'tiktok'))
  .map(l => ({ platform: l.platform, href: l.url, label: `${PLATFORM_NAME[l.platform]} ${l.handle}` }));

function FooterLink({ href, children }: { href: string; children: ReactNode }) {
  return isExternalHref(href)
    ? <a href={href} target="_blank" rel="noopener noreferrer" className="ft-link">{children}</a>
    : <Link href={href} className="ft-link">{children}</Link>;
}

function BackToTop({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => { haptic('selection'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
      className="press ft-top"
    >
      <ArrowUp size={14} strokeWidth={2.5} aria-hidden /> {label}
    </button>
  );
}

export function FooterExperience() {
  const t = useTranslations('Footer');
  // Static pages keep the build year in their HTML. Re-creating the span once
  // in the browser shows the visitor's current year.
  const inBrowser = useSyncExternalStore(() => () => {}, () => true, () => false);
  const tNav = useTranslations('Nav');

  const say = (text: NavText) => navText(tNav, text);

  // On /pilgrimage pages the Register button is for the open pilgrimage.
  const trip = pilgrimageCta(usePathname());
  const registerHref = trip?.href ?? conventionCtaHref;
  const registerCta = (
    <>{trip ? t('registerPilgrimageCta', { year: trip.year }) : t('registerNowCta')} <ArrowRight size={14} strokeWidth={2.5} aria-hidden /></>
  );

  return (
    <footer className="ft">
      <Reveal>
        <div className="ft-inner">
          {/* Brand + newsletter */}
          <div className="ft-top-row">
            <div className="ft-brand">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Image src="/images/logo.png" alt={t('logoAlt')} width={48} height={48}
                  style={{ borderRadius: 12, objectFit: 'cover', flexShrink: 0 }} />
                <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
                  <span style={{ fontSize: 10, letterSpacing: '2.5px', textTransform: 'uppercase', color: 'var(--gold)', fontWeight: 700 }}>{t('orgKicker')}</span>
                  <span className="footer-region" style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 22, color: '#fff', marginTop: 4, letterSpacing: '-.3px' }}><RegionName name={t('orgName')} alternate={t('orgRegion')} /></span>
                </div>
              </div>

              <p className="ft-blurb">{t('blurb')}</p>

              <div className="ft-cta-row">
                {isExternalHref(registerHref) ? (
                  <a href={registerHref} target="_blank" rel="noopener noreferrer" onClick={() => haptic('medium')} className="press ft-cta ft-cta-gold">{registerCta}</a>
                ) : (
                  <Link href={registerHref} onClick={() => haptic('medium')} className="press ft-cta ft-cta-gold">{registerCta}</Link>
                )}
                <Link href="/contact#convention-committee" className="press ft-cta ft-cta-ghost">
                  {t('contactConventionCommittee')}
                </Link>
              </div>

              <Link href={nextConvention.href} className="ft-badge">
                {t('nextConventionBadge', { dates: dateRangeLabel(nextConvention) })}
              </Link>
            </div>

            <div className="ft-news">
              <h2 className="ft-news-h">{t('newsletterHeading')}</h2>
              <p className="ft-news-p">{t('newsletterBody')}</p>
              <NewsletterForm />
            </div>
          </div>

          {/* Directory */}
          <nav aria-label={t('navLabel')} className="ft-grid">
            {groups.map((g) => (
              <div key={g.id} className="ft-col">
                <h2 className="ft-h">{say(g.label)}</h2>
                <ul className="ft-links">
                  {linksFor(g, 'footer').map((l) => (
                    <li key={l.href}><FooterLink href={l.href}>{say(l.label)}</FooterLink></li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="ft-col ft-contact">
              <h2 className="ft-h">{t('contactHeading')}</h2>
              <ul className="ft-links">
                <li><Link href="/contact" className="ft-link">{t('contact')}</Link></li>
                <li>
                  <a href={`tel:${telDigits}`} className="ft-link ft-link-icon">
                    <Phone size={15} strokeWidth={2} aria-hidden /> {telDisplay}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${SITE.email}`} className="ft-link ft-link-icon" style={{ wordBreak: 'break-word' }}>
                    <Mail size={15} strokeWidth={2} aria-hidden /> {SITE.email}
                  </a>
                </li>
                <li>
                  <a href={mapsHref} target="_blank" rel="noopener noreferrer" className="ft-link ft-link-icon ft-address">
                    <MapPin size={15} strokeWidth={2} aria-hidden />
                    <span>
                      {SITE.address.street}<br />
                      {SITE.address.city}, {SITE.address.region} {SITE.address.postalCode}
                      <span className="ft-directions">{t('directions')}</span>
                    </span>
                  </a>
                </li>
              </ul>
            </div>
          </nav>

          {/* Socials, grouped by who runs the account */}
          <div className="ft-follow">
            <h2 className="ft-h ft-follow-h">{t('followHeading')}</h2>
            <div className="ft-follow-groups">
              {[
                { name: t('followCacna'), links: cacnaSocials },
                { name: t('followYouth'), links: youthSocials },
              ].filter(g => g.links.length > 0).map(group => (
                <div key={group.name} className="ft-follow-group">
                  <span className="ft-follow-name">{group.name}</span>
                  <ul className="ft-socials">
                    {group.links.map(s => (
                      <li key={s.href}>
                        <a href={s.href} target="_blank" rel="noopener noreferrer"
                          onClick={() => haptic('selection')} className="press ft-social"
                          aria-label={`${group.name}: ${s.label}`}>
                          {ICONS[s.platform]}<span>{s.label}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom bar */}
          <div className="ft-bottom">
            <nav aria-label={t('legalNavLabel')}>
              <ul className="ft-legal">
                {FOOTER_LEGAL.map(({ href, labelKey }) => (
                  <li key={href}><Link href={href} className="ft-link">{t(labelKey)}</Link></li>
                ))}
              </ul>
            </nav>
            <p style={{ margin: 0 }}>{t('taxStatus')}</p>
            <div className="ft-bottom-row">
              <div className="ft-copy">
                <span key={String(inBrowser)} suppressHydrationWarning>{t('copyright', { year: String(new Date().getFullYear()) })}</span>
                <span className="ft-credit">
                  {t('developedBy')}
                  <a href="https://howzstudios.pages.dev/" target="_blank" rel="noopener noreferrer" className="ft-credit ft-credit-link">
                    <svg width="14" height="14" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
                      <defs>
                        <linearGradient id="ft-howz" x1="0" y1="1" x2="1" y2="0">
                          <stop offset="0" stopColor="#FFB020" />
                          <stop offset=".5" stopColor="#E5398B" />
                          <stop offset="1" stopColor="#3D4DF0" />
                        </linearGradient>
                      </defs>
                      <circle cx="32" cy="32" r="22" fill="none" stroke="url(#ft-howz)" strokeWidth="15" />
                    </svg>
                    <span className="ft-credit-name">howzstudios</span>
                  </a>
                </span>
              </div>
              <BackToTop label={t('backToTop')} />
            </div>
          </div>
        </div>
      </Reveal>
    </footer>
  );
}
