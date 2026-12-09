import type { Metadata } from "next";
import {
  Avatar,
  Button,
  Card,
  KpiCard,
  PageHeader,
  ProBadge,
  ReadinessBar,
  SharingTag,
  Signal,
  Skeleton,
  StatusPill,
} from "@/components/studio/ui";
import { getAskContext, getCoaches, getInsights, getStudents, getStudio } from "@/lib/studio/data";
import { KitPro } from "./KitPro";
import { KitCharts, KitControls, KitTable } from "./KitDemos";
import { KIT_HEAT_CASES, KIT_HEAT_WIDTHS, KIT_LONG } from "./samples";
import { HeatmapCard } from "@/components/studio/overview/HeatmapCard";

export const metadata: Metadata = { title: "Component kit · InBetween Studio" };

const SWATCHES = [
  ["Page", "var(--s-bg)"],
  ["Card", "var(--s-card-bg)"],
  ["Sidebar", "var(--s-side-bg)"],
  ["Sunken", "var(--s-sunken)"],
  ["Gold", "var(--s-gold)"],
  ["Text", "var(--s-text)"],
  ["Text 2", "var(--s-text-2)"],
  ["Text 3", "var(--s-text-3)"],
  ["Red", "var(--s-red)"],
  ["Orange", "var(--s-orange)"],
  ["Green", "var(--s-green)"],
] as const;

export default async function KitPage() {
  const [studio, students, coaches, next, ask] = await Promise.all([getStudio(), getStudents(), getCoaches(), getInsights("next"), getAskContext()]);

  return (
    <>
      <PageHeader
        title="Component kit"
        sub="Every shared piece of the Dome design system, with its states."
        actions={<Button variant="gold">One gold button per screen</Button>}
      />

      <Card title="Pills, badges, avatars, readiness">
        <p className="s-caps mb-3">Status · words and a dot, no frame</p>
        <div className="flex flex-wrap items-center gap-[26px]">
          <StatusPill status="ready" />
          <StatusPill status="on_track" />
          <StatusPill status="behind" />
          <SharingTag sharing="shares_details" />
          <SharingTag sharing="private" />
          <Signal tone="bad">No progress for 3 weeks</Signal>
          <ProBadge />
          <ProBadge locked />
          <ProBadge framed />
        </div>
        <p className="s-caps mb-3 mt-[22px]">Avatars · one tone, gold only for you</p>
        <div className="flex flex-wrap items-center gap-[26px]">
          <Avatar name={studio.owner.full_name} me size={44} />
          <Avatar name="Marco Bellini" size={44} />
          <Avatar name="Sofia Reyes" size={44} />
          <Avatar name={null} size={44} />
        </div>
        <p className="s-caps mb-3 mt-[22px]">Readiness · the thin gold line, tick at 60%</p>
        <div className="flex flex-wrap items-center gap-11">
          <ReadinessBar value={78} />
          <ReadinessBar value={64} />
          <ReadinessBar value={52} />
        </div>
      </Card>

      <KitTable rows={students} asOf={studio.as_of} />

      <Card title="Stress test · Practice heatmap" sub="Each case at the card width it gets in a 1280 px window (292 px) and from 1440 px up (438 px). Height 330 px as on the Overview.">
        <div className="flex flex-col gap-6">
          {KIT_HEAT_CASES.map((c) => (
            <div key={c.id} className="flex flex-col gap-2">
              <p className="s-caps">{c.title}</p>
              <div className="flex items-start gap-4 overflow-x-auto">
                {KIT_HEAT_WIDTHS.map((w) => (
                  <div key={w} className="flex-none" style={{ width: w, height: c.heatmap.slot_hours.length > 5 ? 400 : 330 }}>
                    <HeatmapCard heatmap={c.heatmap} month={studio.month} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <KitPro classes={next.classes} answers={Object.entries(ask.answers).slice(0, 3)} />

      <Card title="Colour tokens">
        <div className="grid grid-cols-6 gap-4">
          {SWATCHES.map(([name, v]) => (
            <div key={name} className="flex flex-col gap-2">
              <span className="h-14 rounded-[14px] border border-white/15" style={{ background: v }} />
              <span className="s-sub">{name}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Type">
        <div className="flex flex-col gap-3">
          <p className="s-page-title">Page title · Outfit 30 / 500</p>
          <p className="s-card-title">Card title · Outfit 15.5 / 500</p>
          <p>Body · Outfit 14 / 400</p>
          <p className="s-sub">Sub-text · Outfit 12.5</p>
          <p className="s-kpi-value">
            <span className="s-num">64</span>
            <span className="s-unit">%</span>
            <span className="s-sub ml-3">KPI · Michroma 29, unit in Outfit</span>
          </p>
        </div>
      </Card>

      <div className="grid grid-cols-4 gap-6">
        <KpiCard
          hero
          label="Studio readiness"
          info="Share of focus points fixed, across all students."
          value={64}
          unit="%"
          delta={{ value: 5, suffix: " pts", label: "vs September" }}
        />
        <KpiCard label="Students behind" value={14} unit="of 62" foot="7 to follow up" pro />
        <KpiCard label="Lessons" value={154} delta={{ value: -3, label: "vs September" }} />
        <KpiCard label="No change" value={118} delta={{ value: 0, label: "vs September" }} />
        <KpiCard label="New studio" value={null} foot="Appears after the first lesson" />
        <KpiCard label="Seven digits" value={KIT_LONG.big} unit="sessions" />
        <KpiCard label="A long KPI title that wraps onto a second line without breaking" value={14} unit="of 62 students" />
        <KpiCard label="No delta" value="£570" unit="/month" />
      </div>

      <Card title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="gold">Gold (main action)</Button>
          <Button variant="white">White</Button>
          <Button variant="dark">Dark</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="gold-outline">Unlock Pro</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Close studio</Button>
          <Button variant="outline" size="sm">
            Small
          </Button>
          <Button variant="outline" disabled>
            Disabled
          </Button>
        </div>
      </Card>

      <KitControls />

      <KitCharts coaches={coaches} />

      <div className="grid grid-cols-3 gap-6">
        <Card title="Long text">
          <div className="flex min-w-0 flex-col gap-2">
            <p className="s-truncate font-medium">{KIT_LONG.name45}</p>
            <p className="s-card-title">{KIT_LONG.studio60}</p>
            <p className="s-sub break-all">{KIT_LONG.email}</p>
          </div>
        </Card>
        <Card title="Skeleton">
          <div className="flex flex-col gap-3">
            <Skeleton w="60%" h={16} />
            <Skeleton h={12} />
            <Skeleton w="80%" h={12} />
            <Skeleton h={80} r={18} />
          </div>
        </Card>
        <Card title="Sunken block">
          <div className="s-block">
            <p className="s-sub">Fields, tiles and rows sit in rgba(0,0,0,0.30) with a 22 px radius.</p>
          </div>
        </Card>
      </div>
    </>
  );
}
