"use client";

// Interactive part of the component kit.

import { ArrowDownUp, Check, Download, Lock, Search, UserPlus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { BarList } from "@/components/studio/charts/BarList";
import { LevelGrid } from "@/components/studio/charts/LevelGrid";
import { LineChart } from "@/components/studio/charts/LineChart";
import { MiniBars } from "@/components/studio/charts/MiniBars";
import {
  CheckPill,
  Chip,
  InfoTip,
  SearchField,
  Segmented,
  Select,
  Switch,
  Tabs,
  TextField,
  tabPanelProps,
} from "@/components/studio/controls";
import { DataTable, type Column } from "@/components/studio/DataTable";
import { Modal } from "@/components/studio/Modal";
import { Avatar, Button, Card, EmptyState, ReadinessBar } from "@/components/studio/ui";
import { showToast, studioActions } from "@/lib/studio/actions";
import { STUDIO_BASE, STYLE_LABEL } from "@/lib/studio/constants";
import { relativeDay } from "@/lib/studio/format";
import type { CoachRow, StudentRow } from "@/lib/studio/types";
import {
  KIT_CATEGORIES,
  KIT_DAYS,
  KIT_FAQ,
  KIT_HEAT,
  KIT_INTENSITY,
  KIT_SLOTS,
  KIT_STYLES,
  KIT_TREND,
  KIT_WEEK,
} from "./samples";
import { Accordion } from "@/components/studio/ui";

type StatusFilter = "all" | "ready" | "on_track" | "behind";
const LEVELS: [string, string, string, string] = ["Low", "Medium", "High", "Peak"];

export function KitControls() {
  const [seg, setSeg] = useState<StatusFilter>("all");
  const [tab, setTab] = useState<"next" | "month">("next");
  const [chip, setChip] = useState("all");
  const [sw1, setSw1] = useState(true);
  const [sw2, setSw2] = useState(false);
  const [latin, setLatin] = useState(true);
  const [ballroom, setBallroom] = useState(false);
  const [country, setCountry] = useState("gb");
  const [modal, setModal] = useState(false);

  return (
    <div className="grid grid-cols-2 gap-6">
      <Card title="Tabs and segmented filter">
        <div className="flex flex-col gap-4">
          <Tabs
            idBase="kit"
            label="Insights view"
            size="lg"
            value={tab}
            onChange={setTab}
            options={[
              { value: "next", label: "Next classes" },
              { value: "month", label: "This month" },
            ]}
          />
          <div {...tabPanelProps("kit", tab)} className="s-sub">
            Panel: {tab === "next" ? "Next classes" : "This month"}
          </div>
          <Segmented
            label="Readiness"
            value={seg}
            onChange={setSeg}
            options={[
              { value: "all", label: "All" },
              { value: "ready", label: "Ready" },
              { value: "on_track", label: "On track" },
              { value: "behind", label: "Behind" },
            ]}
          />
        </div>
      </Card>

      <Card title="Chips">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: "All coaches" },
            { id: "marco", label: "Marco", count: 18 },
            { id: "sofia", label: "Sofia", count: 14 },
            { id: "james", label: "James", count: 11, locked: true },
            { id: "elena", label: "Elena", count: 19 },
          ].map((c) => (
            <Chip
              key={c.id}
              pressed={chip === c.id}
              onClick={() => setChip(c.id)}
              count={c.count}
              icon={c.locked ? <Lock size={12} aria-hidden /> : undefined}
            >
              {c.label}
            </Chip>
          ))}
        </div>
      </Card>

      <Card title="Switches and check pills">
        <div className="flex flex-col gap-4">
          <label className="flex items-center justify-between gap-4">
            <span>Weekly summary email (on)</span>
            <Switch label="Weekly summary email" checked={sw1} onChange={setSw1} />
          </label>
          <label className="flex items-center justify-between gap-4">
            <span>Premium for all students (off)</span>
            <Switch label="Premium for all students" checked={sw2} onChange={setSw2} />
          </label>
          <label className="flex items-center justify-between gap-4">
            <span className="s-muted">Disabled</span>
            <Switch label="Disabled" checked={false} onChange={() => {}} disabled />
          </label>
          <div className="flex flex-wrap gap-2">
            <CheckPill checked={latin} onChange={setLatin}>
              Latin
            </CheckPill>
            <CheckPill checked={ballroom} onChange={setBallroom}>
              Ballroom
            </CheckPill>
          </div>
        </div>
      </Card>

      <Card title="Fields">
        <div className="grid grid-cols-2 gap-4">
          <TextField label="Studio name" placeholder="Bellini Dance Studio" />
          <TextField label="Billing email" defaultValue="laura@" error="Enter a full email address." />
          <Select
            label="Country"
            value={country}
            onChange={setCountry}
            options={[
              { value: "gb", label: "United Kingdom" },
              { value: "ie", label: "Ireland" },
              { value: "fr", label: "France" },
              { value: "ch", label: "Switzerland" },
            ]}
          />
          <div className="s-field">
            <span className="s-label">Search</span>
            <SearchField label="Search named students" placeholder="Search named students" />
          </div>
          <TextField label="Message" multiline placeholder="Write your message" className="col-span-2" />
        </div>
      </Card>

      <Card title="Overlays and actions">
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => setModal(true)}>
            Open modal
          </Button>
          <Button variant="outline" icon={<Download size={16} aria-hidden />} onClick={() => studioActions.exportReport("kit")}>
            Export (toast)
          </Button>
          <Button variant="ghost" onClick={() => showToast("Code copied")}>
            Copy code (toast)
          </Button>
          <span className="inline-flex items-center gap-2">
            Info tooltip <InfoTip>Readiness is the share of focus points a student has fixed.</InfoTip>
          </span>
        </div>
        <Modal open={modal} onClose={() => setModal(false)} title="Modal title" sub="Escape, the cross or a click outside closes it.">
          <div className="flex flex-col gap-4">
            <TextField label="First field" placeholder="Focus stays inside" />
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setModal(false)}>
                Cancel
              </Button>
              <Button variant="white" onClick={() => setModal(false)}>
                Done
              </Button>
            </div>
          </div>
        </Modal>
      </Card>

      <Card title="Accordion">
        <Accordion items={KIT_FAQ} />
      </Card>
    </div>
  );
}

export function KitTable({ rows, asOf }: { rows: StudentRow[]; asOf: string }) {
  const [filter, setFilter] = useState("");
  // A name search only matches named students; the private-coach line hides while searching.
  const q = filter.trim().toLowerCase();
  const shown = q ? rows.filter((r) => r.kind === "named" && r.full_name.toLowerCase().includes(q)) : rows;
  const named = rows.filter((r) => r.kind === "named").length;

  const columns: Column<StudentRow>[] = [
    {
      id: "student",
      header: "Student",
      width: "34%",
      sortValue: (r) => (r.kind === "named" ? r.full_name : null),
      cell: (r) => (
        <span className="flex min-w-0 items-center gap-3.5">
          <Avatar name={r.kind === "named" ? r.full_name : null} size={44} />
          <span className="flex min-w-0 flex-col">
            <span className="s-cell-name s-truncate">
              {r.kind === "named" ? r.full_name : `${r.student_count} students`}
            </span>
            <span className="s-cell-sub s-truncate">
              {r.kind === "named" ? `${STYLE_LABEL[r.style]} · ${r.level}` : "Private coach · counted only"}
            </span>
          </span>
        </span>
      ),
    },
    {
      id: "coach",
      header: "Coach",
      width: "18%",
      muted: true,
      sortValue: (r) => (r.kind === "named" ? r.coach_name : null),
      // A private coach's line never says who the coach is in the student list.
      cell: (r) => (r.kind === "named" ? <span className="s-truncate block">{r.coach_name}</span> : null),
    },
    {
      id: "readiness",
      header: "Readiness",
      width: "27%",
      sortValue: (r) => (r.kind === "named" ? r.readiness : null),
      cell: (r) =>
        r.kind === "named" ? <ReadinessBar value={r.readiness} showStatus /> : <span className="s-muted">—</span>,
    },
    {
      id: "lessons",
      header: "Lessons",
      width: "80px",
      align: "right",
      sortValue: (r) => (r.kind === "named" ? r.lesson_count : null),
      cell: (r) => (r.kind === "named" ? r.lesson_count : null),
    },
    {
      id: "practice",
      header: "Last practice",
      width: "136px",
      muted: true,
      cell: (r) => (r.kind === "named" ? relativeDay(r.last_practice_at, asOf) : null),
    },
  ];

  return (
    <Card
      title="Students"
      action={
        <SearchField
          label="Search named students"
          placeholder="Search named students"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="w-[260px]"
          pill
        />
      }
    >
      <DataTable
        caption="Students"
        columns={columns}
        rows={shown}
        rowKey={(r) => (r.kind === "named" ? r.id : `private-${r.coach_id}`)}
        defaultSort={{ id: "readiness", dir: "asc" }}
        pinBottom={(r) => r.kind === "private_group"}
        muted={(r) => r.kind === "private_group"}
        limit={4}
        rowHref={(r) => (r.kind === "named" ? `${STUDIO_BASE}/students/${r.id}` : null)}
        rowLinkLabel={(r) => (r.kind === "named" ? `Open ${r.full_name}` : "Open")}
        empty={
          <EmptyState
            icon={<Search size={20} aria-hidden />}
            title="No named students match"
            action={
              <Button variant="outline" size="sm" onClick={() => setFilter("")}>
                Clear filters
              </Button>
            }
          />
        }
        footer={({ shown: s, total, showAll, expanded }) => (
          <div className="s-table-foot">
            <span>
              {s} of {named}
            </span>
            {!expanded && s < total ? (
              <button type="button" className="s-text-btn" onClick={showAll}>
                Show all
              </button>
            ) : null}
          </div>
        )}
      />
    </Card>
  );
}

export function KitCharts({ coaches }: { coaches: CoachRow[] }) {
  const maxLessons = Math.max(1, ...coaches.map((c) => c.lesson_count));
  return (
    <div className="grid grid-cols-2 gap-6">
      <Card title="Readiness trend" sub="Hover or focus, then use the arrow keys.">
        <LineChart
          label="Readiness from May to October, studio and coach"
          series={KIT_TREND}
          refLine={{ value: 60, label: "Goal 60 %" }}
        />
      </Card>
      <Card title="Practice heatmap">
        <LevelGrid
          label="Practice by day and time"
          rows={KIT_DAYS}
          cols={KIT_SLOTS}
          levels={KIT_HEAT}
          levelNames={LEVELS}
          tip={(r, c) => (
            <>
              <strong>
                {KIT_DAYS[r]} · {KIT_SLOTS[c]}
              </strong>
              <div>{LEVELS[KIT_HEAT[r][c]]}</div>
            </>
          )}
        />
      </Card>
      <Card title="Intensity grid" sub="Highest cell outlined.">
        <LevelGrid
          label="Corrections that keep coming back, by style and category"
          rows={KIT_STYLES}
          cols={KIT_CATEGORIES}
          levels={KIT_INTENSITY}
          levelNames={LEVELS}
          highlightMax
          rowLabelWidth={72}
          cellHeight={44}
          tip={(r, c) => (
            <>
              <strong>
                {KIT_STYLES[r]} · {KIT_CATEGORIES[c]}
              </strong>
              <div>{LEVELS[KIT_INTENSITY[r][c]]}</div>
            </>
          )}
        />
      </Card>
      <Card title="Bars (coach lessons, from the data layer)">
        <BarList
          label="Lessons per coach"
          max={maxLessons}
          items={coaches.map((c) => ({
            id: c.id,
            label: c.full_name,
            value: c.lesson_count,
            display: `${c.lesson_count} lessons`,
            private: false,
          }))}
        />
      </Card>
      <Card title="Mini bars">
        <MiniBars label="Practice sessions per day" bars={KIT_WEEK} unit=" sessions" />
      </Card>
      <Card title="Proposed: open menus (not drawn in the references)">
        <div className="flex flex-wrap items-start gap-6">
          <div className="s-pop" style={{ position: "static" }} aria-hidden>
            <p className="s-eyebrow px-3 pb-1 pt-1">Sort by</p>
            {["Avg readiness", "Students", "Lessons", "Last lesson"].map((l, i) => (
              <span key={l} className="s-pop-item" data-active={i === 1}>
                <ArrowDownUp size={15} /> <span className="flex-1">{l}</span> {i === 0 ? <Check size={15} /> : null}
              </span>
            ))}
          </div>
          <div className="s-pop" style={{ position: "static" }} aria-hidden>
            {["Weekly", "Monthly", "Quarterly"].map((l) => (
              <span key={l} className="s-pop-item">
                <span className="flex-1">{l}</span> {l === "Monthly" ? <Check size={15} /> : null}
              </span>
            ))}
          </div>
        </div>
        <p className="s-sub mt-4">
          Live versions: the period picker in the top bar, Country in Fields, the account pill.{" "}
          <Link href={STUDIO_BASE} className="underline">
            Back to Overview
          </Link>
          .
        </p>
      </Card>
      <Card title="Buttons with icons">
        <div className="flex flex-wrap gap-3">
          <Button variant="white" icon={<UserPlus size={16} aria-hidden />} onClick={() => studioActions.inviteCoach({ email: "" })}>
            Invite a coach
          </Button>
          <Button variant="dark" icon={<Download size={16} aria-hidden />}>
            Export
          </Button>
        </div>
      </Card>
    </div>
  );
}
