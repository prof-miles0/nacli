// One account, read from its stack's Dragonite database: everything Dragonite
// stores about it but the password and refresh token (which never leave the
// server), and a form to change what an admin may need to fix by hand.

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { KeyRound, Trash2, UserRound, X } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import type { AccountChanges, AccountRow } from "@shared/types";
import { DeleteAccountsModal } from "@/components/account-delete";
import { SwitchRow } from "@/components/area-form";
import { StackTag } from "@/components/stack-tag";
import { toast } from "@/components/toaster";
import { Button, Input, Label, Modal, Select, Spinner } from "@/components/ui";
import { endpoints } from "@/lib/api";
import { cn, fmt } from "@/lib/utils";

const PROVIDERS = ["ptc", "google"];

/** Unix seconds (Dragonite's columns) to a time, or nothing for 0 and null. */
const ts = (s: number | null | undefined) => (s && s > 1 ? s * 1000 : undefined);
/** "2h 5m ago" or "in 1d 3h" (a warning's expiry, the next time it may be used), and the date. */
const when = (s: number | null | undefined) => {
  const t = ts(s);
  if (!t) return "—";
  const rel = t > Date.now() ? `in ${fmt.duration(t - Date.now())}` : fmt.ago(t);
  return `${rel} · ${fmt.time(t)}`;
};
/** A datetime-local input's value and back, in the browser's time zone. */
const toLocal = (s: number | null | undefined) => {
  const t = ts(s);
  if (!t) return "";
  const d = new Date(t);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};
const fromLocal = (v: string) => (v ? Math.round(new Date(v).getTime() / 1000) : 0);

interface Form {
  email: string;
  provider: string;
  level: string;
  warn: boolean;
  warnUntil: string;
  suspended: boolean;
  banned: boolean;
  invalid: boolean;
  clearAuthBan: boolean;
  clearToken: boolean;
  password: string;
  /** The times Dragonite keeps (datetime-local values, "" for none) and its counters. */
  times: Record<TimeColumn, string>;
  disables: string;
  arBanState: string;
}

/** The time columns the lower box shows, in its order, with their labels. */
const TIMES = [
  ["last_selected", "Last used"],
  ["last_released", "Released"],
  ["next_available_time", "Next available"],
  ["last_disabled", "Last disabled"],
  ["ar_ban_last_checked", "AR ban checked"],
] as const;
type TimeColumn = (typeof TIMES)[number][0];

/** A whole number within 0..max, or NaN. */
const whole = (v: string, max: number) => {
  const n = Number(v);
  return v.trim() !== "" && Number.isInteger(n) && n >= 0 && n <= max ? n : Number.NaN;
};

const formOf = (a: AccountRow): Form => ({
  email: a.email ?? "",
  provider: a.provider,
  level: String(a.level),
  warn: a.warn,
  warnUntil: toLocal(a.warn_expiration),
  suspended: a.suspended,
  banned: a.banned,
  invalid: a.invalid,
  clearAuthBan: false,
  clearToken: false,
  password: "",
  times: Object.fromEntries(TIMES.map(([c]) => [c, toLocal(a[c])])) as Record<TimeColumn, string>,
  disables: String(a.consecutive_disable_count ?? 0),
  arBanState: a.ar_ban_state == null ? "" : String(a.ar_ban_state),
});

/** Only what differs from the account as it was read. */
function changesOf(a: AccountRow, f: Form): AccountChanges {
  const c: AccountChanges = {};
  if (f.email.trim() !== (a.email ?? "")) c.email = f.email.trim() || null;
  if (f.provider !== a.provider) c.provider = f.provider;
  if (Number(f.level) !== a.level) c.level = Number(f.level);
  if (f.warn !== a.warn) c.warn = f.warn;
  // Compared as the field shows it (to the minute), so an untouched field is no change.
  if (f.warnUntil !== toLocal(a.warn_expiration)) c.warn_expiration = fromLocal(f.warnUntil);
  if (f.suspended !== a.suspended) c.suspended = f.suspended;
  if (f.banned !== a.banned) c.banned = f.banned;
  if (f.invalid !== a.invalid) c.invalid = f.invalid;
  if (f.clearAuthBan) c.clear_auth_ban = true;
  if (f.clearToken) c.clear_refresh_token = true;
  if (f.password) c.password = f.password;
  // Dragonite's time columns and AR ban state are nullable: emptied, they are cleared.
  for (const [col] of TIMES) if (f.times[col] !== toLocal(a[col])) c[col] = f.times[col] ? fromLocal(f.times[col]) : null;
  if (whole(f.disables, 65_535) !== (a.consecutive_disable_count ?? 0)) c.consecutive_disable_count = whole(f.disables, 65_535);
  if (f.arBanState.trim() !== String(a.ar_ban_state ?? "")) c.ar_ban_state = f.arBanState.trim() ? whole(f.arBanState, 255) : null;
  return c;
}

/** One field of the lower box: its label, the input and a line under it (what it holds now). */
function Fact({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-1">
      <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{label}</span>
      <div className="flex items-center gap-1">{children}</div>
      <span className="truncate text-[11px] text-muted-foreground tabular-nums">{hint ?? "\u00a0"}</span>
    </label>
  );
}

/** The account's modal: what Dragonite stores, and the form to change it (not while in use). */
export function AccountModal({
  stack,
  username,
  nameOf,
  onClose,
}: {
  stack: string;
  username: string;
  nameOf: (id: string) => string;
  onClose: () => void;
}) {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["account-one", stack, username], queryFn: () => endpoints.account(stack, username) });
  const a = q.data?.account;
  const [form, setForm] = useState<Form>();
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);
  useEffect(() => {
    if (a && !form) setForm(formOf(a));
  }, [a, form]);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => (f ? { ...f, [k]: v } : f));
  const changes = a && form ? changesOf(a, form) : {};
  const level = Number(form?.level);
  const invalidLevel = !Number.isInteger(level) || level < 0 || level > 80;
  const invalidDisables = !!form && Number.isNaN(whole(form.disables, 65_535));
  const invalidArBan = !!form && form.arBanState.trim() !== "" && Number.isNaN(whole(form.arBanState, 255));
  const setTime = (col: TimeColumn, v: string) => setForm((f) => (f ? { ...f, times: { ...f.times, [col]: v } } : f));
  const locked = !!q.data?.inUse;

  const save = async () => {
    setBusy(true);
    try {
      const r = await endpoints.editAccount(stack, username, changes);
      toast(
        r.reloadError
          ? { tone: "warning", text: `${username} saved, but Dragonite did not reload its accounts: ${r.reloadError}` }
          : { tone: "success", text: `${username} saved; Dragonite reloaded its accounts` },
      );
      void qc.invalidateQueries({ predicate: (x) => String(x.queryKey[0]).startsWith("account") });
      onClose();
    } catch (e) {
      toast({ text: (e as Error).message, error: true });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      wide
      icon={<UserRound />}
      title={
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-mono">{username}</span>
          <StackTag id={stack} />
        </span>
      }
      description={locked ? "In use by a worker: it can be edited once it is let go." : "From the stack's Dragonite database."}
      footer={
        <>
          {a && !locked ? (
            <Button variant="ghost" disabled={busy} onClick={() => setDeleting(true)} className="mr-auto text-red-400 hover:text-red-400">
              <Trash2 />
              Delete
            </Button>
          ) : null}
          <Button variant="ghost" onClick={onClose}>
            {locked ? "Close" : "Cancel"}
          </Button>
          {locked ? null : (
            <Button disabled={busy || !Object.keys(changes).length || invalidLevel || invalidDisables || invalidArBan} onClick={save}>
              {busy ? <Spinner className="size-4" /> : null}
              Save
            </Button>
          )}
        </>
      }
    >
      {deleting ? <DeleteAccountsModal accounts={[{ stack, username }]} nameOf={nameOf} onClose={() => setDeleting(false)} onDone={onClose} /> : null}
      {q.error ? (
        <p className="text-sm text-red-300">{(q.error as Error).message}</p>
      ) : !a || !form ? (
        <Spinner className="mx-auto my-10" />
      ) : (
        <fieldset disabled={locked || busy} className={cn("flex flex-col gap-5", locked && "[&_input]:opacity-60 [&_select]:opacity-60 [&_[role=switch]]:opacity-60")}>
          <section className="grid gap-3 sm:grid-cols-3">
            <label className="flex flex-col gap-1.5">
              <Label>Level</Label>
              <Input type="number" min={0} max={80} value={form.level} onChange={(e) => set("level", e.target.value)} className={cn(invalidLevel && "border-red-500/60")} />
            </label>
            <label className="flex flex-col gap-1.5">
              <Label>Provider</Label>
              <Select value={form.provider} onChange={(e) => set("provider", e.target.value)}>
                {[...new Set([...PROVIDERS, a.provider])].map((p) => (
                  <option key={p} value={p}>
                    {p.toUpperCase()}
                  </option>
                ))}
              </Select>
            </label>
            <label className="flex flex-col gap-1.5">
              <Label>Email</Label>
              <Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="none" />
            </label>
          </section>

          <section className="flex flex-col gap-2">
            <Label>State</Label>
            <div className="grid gap-2 sm:grid-cols-2">
              <SwitchRow title="Warned" hint={a.warn ? `Until ${when(a.warn_expiration)}` : "Niantic's warning"} on={form.warn} onChange={(v) => set("warn", v)} />
              <SwitchRow title="Suspended" hint={a.last_suspended ? `Last ${when(a.last_suspended)}` : "Never"} on={form.suspended} onChange={(v) => set("suspended", v)} />
              <SwitchRow title="Banned" hint={a.last_banned ? `Last ${when(a.last_banned)}` : "Never"} on={form.banned} onChange={(v) => set("banned", v)} />
              <SwitchRow title="Invalid" hint="Dragonite will not use it" on={form.invalid} onChange={(v) => set("invalid", v)} />
            </div>
            {form.warn ? (
              <label className="flex flex-col gap-1.5 sm:w-1/2">
                <span className="text-xs text-muted-foreground">Warning expires</span>
                <Input type="datetime-local" value={form.warnUntil} onChange={(e) => set("warnUntil", e.target.value)} />
              </label>
            ) : null}
            {a.auth_banned ? (
              <SwitchRow
                title="Lift the login ban"
                hint={`The provider refused its login ${when(a.auth_banned)}`}
                on={form.clearAuthBan}
                onChange={(v) => set("clearAuthBan", v)}
              />
            ) : null}
          </section>

          <section className="flex flex-col gap-2">
            <Label>Login</Label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-muted-foreground">New password</span>
                <Input type="password" autoComplete="new-password" value={form.password} onChange={(e) => set("password", e.target.value)} placeholder="unchanged" />
              </label>
              <div className="flex items-end">
                {a.has_refresh_token ? (
                  <SwitchRow
                    title={
                      <span className="inline-flex items-center gap-1.5">
                        <KeyRound className="size-3.5 text-green-400" />
                        Clear the refresh token
                      </span>
                    }
                    hint={`Refreshed ${when(a.last_refreshed)}; Dragonite logs in again`}
                    on={form.clearToken}
                    onChange={(v) => set("clearToken", v)}
                  />
                ) : (
                  <span className="text-xs text-muted-foreground">No refresh token stored: Dragonite logs in with the password.</span>
                )}
              </div>
            </div>
          </section>

          <section className="grid gap-x-4 gap-y-2 rounded-xl border bg-muted/20 p-4 sm:grid-cols-2 lg:grid-cols-3">
            {TIMES.map(([col, label]) => (
              <Fact key={col} label={label} hint={form.times[col] === toLocal(a[col]) ? when(a[col]) : form.times[col] ? undefined : "Cleared"}>
                <Input type="datetime-local" value={form.times[col]} onChange={(e) => setTime(col, e.target.value)} className="h-8 text-xs" />
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  title="Clear"
                  aria-label={`Clear ${label}`}
                  onClick={() => setTime(col, "")}
                  className={cn("size-8 shrink-0", !form.times[col] && "invisible")}
                >
                  <X />
                </Button>
              </Fact>
            ))}
            <Fact label="Disables in a row">
              <Input type="number" min={0} max={65535} value={form.disables} onChange={(e) => set("disables", e.target.value)} className={cn("h-8 text-xs", invalidDisables && "border-red-500/60")} />
              <span className="size-8 shrink-0" aria-hidden />
            </Fact>
            <Fact label="AR ban state" hint="As Dragonite stores it">
              <Input type="number" min={0} max={255} value={form.arBanState} placeholder="none" onChange={(e) => set("arBanState", e.target.value)} className={cn("h-8 text-xs", invalidArBan && "border-red-500/60")} />
              <span className="size-8 shrink-0" aria-hidden />
            </Fact>
          </section>
        </fieldset>
      )}
    </Modal>
  );
}
