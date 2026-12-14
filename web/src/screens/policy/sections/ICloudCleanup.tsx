import { Switch } from "@/ui";
import { NumberField, Section, type SectionProps } from "./common";
import { bool } from "./values";

const warn = (text: string) => <span className="text-red">{text}</span>;

export function ICloudCleanup({ draft, setOpt, fieldError }: SectionProps) {
  const o = draft.icloudpd;
  // An incomplete list from Apple must never drive deletions (see Safety check).
  const indexing = bool(o.ignore_indexing_state);
  const blocked = "Off while “Continue while iCloud is still indexing” is on";
  return (
    <Section title="iCloud cleanup">
      <Switch
        label="Mirror deletions"
        hint={indexing ? blocked : warn("Deletes downloaded files that you deleted in iCloud")}
        checked={bool(o.auto_delete)}
        disabled={indexing}
        onChange={(v) => setOpt("auto_delete", v)}
      />
      <Switch
        label="Delete from iCloud after download"
        hint={indexing ? blocked : warn("Deletes photos from iCloud")}
        checked={bool(o.delete_after_download)}
        disabled={indexing}
        onChange={(v) => setOpt("delete_after_download", v)}
      />
      <NumberField
        label="Keep the most recent days in iCloud"
        hint={indexing ? blocked : warn("Deletes older photos from iCloud; empty keeps everything")}
        value={o.keep_icloud_recent_days}
        disabled={indexing}
        onChange={(v) => setOpt("keep_icloud_recent_days", v)}
        error={fieldError("icloudpd.keep_icloud_recent_days")}
      />
    </Section>
  );
}
