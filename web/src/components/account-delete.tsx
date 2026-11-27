// Deleting accounts: the ticked ones (from the selection bar) or the one open
// in its modal. The rows leave their stack's Dragonite database and that
// Dragonite reloads its accounts; those a worker is using are left.

import { useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import type { AccountDeleteResult } from "@shared/types";
import type { PickedAccount } from "@/components/account-move";
import { toast } from "@/components/toaster";
import { Button, Modal } from "@/components/ui";
import { endpoints } from "@/lib/api";
import { fmt } from "@/lib/utils";

const plural = (n: number, one: string, many = `${one}s`) => `${fmt.int(n)} ${n === 1 ? one : many}`;

/** One toast for the whole delete: what went, what stayed and why, and the reloads. */
function report(r: AccountDeleteResult, nameOf: (id: string) => string) {
  const deleted = r.results.reduce((n, x) => n + x.deleted, 0);
  const notes: string[] = [];
  const inUse = r.results.reduce((n, x) => n + x.inUse, 0);
  const gone = r.results.reduce((n, x) => n + x.missing, 0);
  if (inUse) notes.push(`${plural(inUse, "account")} in use, left`);
  if (gone) notes.push(`${plural(gone, "account")} no longer there`);
  for (const x of r.results.filter((x) => x.error)) notes.push(`${nameOf(x.stack)}: ${x.error}`);
  for (const x of r.reloads.filter((x) => x.error)) notes.push(`reload accounts failed in ${nameOf(x.stack)}: ${x.error}`);
  toast({
    tone: notes.length ? (deleted ? "warning" : "error") : "success",
    text: deleted
      ? `${plural(deleted, "account")} deleted; accounts reloaded in ${r.reloads.filter((x) => !x.error).map((x) => nameOf(x.stack)).join(", ") || "none"}${notes.length ? ` · ${notes.join(" · ")}` : ""}`
      : notes.join(" · ") || "Nothing to delete",
  });
  return deleted;
}

/**
 * Asks before deleting `accounts`, then deletes them. `onDone` runs when at
 * least one went; `onClose` either way.
 */
export function DeleteAccountsModal({
  accounts,
  nameOf,
  onClose,
  onDone,
}: {
  accounts: PickedAccount[];
  nameOf: (id: string) => string;
  onClose: () => void;
  onDone: () => void;
}) {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const stacks = [...new Set(accounts.map((a) => a.stack))].map(nameOf);
  const one = accounts.length === 1 ? accounts[0] : undefined;

  const run = async () => {
    setBusy(true);
    let deleted = 0;
    try {
      deleted = report(await endpoints.deleteAccounts(accounts), nameOf);
    } catch (e) {
      toast({ text: (e as Error).message, error: true });
    } finally {
      setBusy(false);
      void qc.invalidateQueries({ predicate: (q) => String(q.queryKey[0]).startsWith("account") });
    }
    onClose();
    if (deleted) onDone();
  };

  return (
    <Modal
      open
      onClose={busy ? () => {} : onClose}
      icon={<Trash2 />}
      title={one ? `Delete ${one.username}?` : `Delete ${plural(accounts.length, "account")}?`}
      footer={
        <>
          <Button variant="ghost" disabled={busy} onClick={onClose}>
            Cancel
          </Button>
          <Button variant="destructive" loading={busy} onClick={run}>
            <Trash2 />
            Delete
          </Button>
        </>
      }
    >
      <p className="text-sm text-muted-foreground">
        {one ? "It leaves" : "They leave"} {stacks.length > 1 ? `the databases of ${stacks.join(", ")}` : `${stacks[0]}'s database`} for good, with
        {one ? " its" : " their"} password and token, and Dragonite reloads its accounts. This cannot be undone.{" "}
        {one ? "If a worker is using it by then, it is left." : "Accounts a worker is using by then are left."}
      </p>
    </Modal>
  );
}
