import { Switch } from "@/ui";
import { NumberField, Section, type SectionProps } from "./common";
import { bool } from "./values";

export function Safety({ draft, set, setOpt, fieldError }: SectionProps) {
  const o = draft.icloudpd;
  const deletes =
    bool(o.auto_delete) ||
    bool(o.delete_after_download) ||
    (o.keep_icloud_recent_days !== undefined && o.keep_icloud_recent_days !== null);
  return (
    <Section title="Safety check">
      <NumberField
        label="Ask me first when more files than this would download"
        hint="Empty uses the default from Settings → App"
        value={draft.gate_threshold}
        onChange={(v) => set({ gate_threshold: v ?? null })}
        error={fieldError("gate_threshold")}
      />
      <Switch
        label="Continue while iCloud is still indexing"
        hint={
          deletes
            ? "Not available while iCloud cleanup is on: an incomplete list must never delete anything."
            : "Apple sometimes reports a finished library as still indexing, and backups stop. With this on they continue; a night's list can then be incomplete, and a later run catches up."
        }
        checked={bool(o.ignore_indexing_state)}
        disabled={deletes}
        onChange={(v) => setOpt("ignore_indexing_state", v)}
      />
    </Section>
  );
}
