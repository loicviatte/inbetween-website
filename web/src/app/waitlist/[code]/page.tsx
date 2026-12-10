import "../../dome.css";
import { notFound } from "next/navigation";
import { getStatusByCode } from "@/lib/rank";
import { footer, rank as t } from "@/content/home";
import { DomeShell } from "@/components/dome/DomeShell";
import { SiteNav } from "@/components/dome/SiteChrome";
import { RankClient } from "./RankClient";

// Next 16: route params are async.
type Params = { params: Promise<{ code: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Params) {
  const { code } = await params;
  return {
    title: `You're on the InBetween waitlist — ${code}`,
    description:
      "Your spot on the InBetween waitlist. Share your link to move up the list.",
    robots: { index: false, follow: false },
  };
}

export default async function WaitlistRankPage({ params }: Params) {
  const { code } = await params;
  if (!/^[A-Z0-9]{8}$/.test(code)) notFound();

  const status = await getStatusByCode(code);
  if (!status) notFound();

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
    "https://useinbetween.com";
  const referralUrl = `${siteUrl}/?ref=${status.code}`;

  return (
    <DomeShell className="rk">
      <SiteNav variant="page" />
      <main className="rk-main">
        <div className="rk-arc" aria-hidden="true">
          <svg viewBox="0 0 1000 360" preserveAspectRatio="none">
            <defs>
              <linearGradient id="rkArcg" gradientUnits="userSpaceOnUse" x1="40" y1="0" x2="960" y2="0">
                <stop offset="0" stopColor="#e8b530" stopOpacity="0.15" />
                <stop offset="0.5" stopColor="#f0c24a" stopOpacity="0.65" />
                <stop offset="1" stopColor="#f9df9b" />
              </linearGradient>
              <filter id="rkArcs" filterUnits="userSpaceOnUse" x="-80" y="-80" width="1160" height="520">
                <feGaussianBlur stdDeviation="14" />
              </filter>
            </defs>
            <path d="M 40 340 A 660.0 660.0 0 0 1 960 340" fill="none" stroke="url(#rkArcg)" strokeWidth="30" strokeLinecap="round" filter="url(#rkArcs)" opacity="0.45" />
            <path d="M 40 340 A 660.0 660.0 0 0 1 960 340" fill="none" stroke="url(#rkArcg)" strokeWidth="7" strokeLinecap="round" />
            <path d="M 40 420 A 620.0 620.0 0 0 1 960 420" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
          </svg>
        </div>

        <div className="wb-wrap rk-body">
          <span className="eye">{t.eyebrow}</span>
          <span className="rk-label">{t.label}</span>
          <span className="wb-n rk-num">#{status.rank.toLocaleString("en")}</span>
          <span className="rk-total">
            {t.of} {status.totalSignups.toLocaleString("en")} {t.audience[status.role === "coach" ? "coach" : "dancer"]}
          </span>
          <h1 className="rk-h1">
            {t.title} <span>{t.titleGold}</span>
          </h1>
          <p className="rk-sub">{t.sub}</p>

          <div className="wb-card rk-card">
            <RankClient referralUrl={referralUrl} />
            <div className="wb-hair" />
            <div className="rk-stats">
              <div>
                <span className="wb-n">{status.referrals.toLocaleString("en")}</span>
                <span>{t.friends}</span>
              </div>
              <div>
                <span className="wb-n">{(status.referrals * 10).toLocaleString("en")}</span>
                <span>{t.climbed}</span>
              </div>
            </div>
            {status.referrals === 0 && <span className="rk-empty">{t.empty}</span>}
          </div>
        </div>
      </main>
      <footer className="rk-foot">{footer.copyright}</footer>
    </DomeShell>
  );
}
