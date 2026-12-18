import { Info } from "lucide-react";

/** Rules that change by session: send students to the official notice. */
export function OfficialNote({ checked = "December 2026" }: { checked?: string }) {
  return (
    <p className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden />
      <span>
        Checked in {checked}. HEC can change fees, dates and score rules for each session, so always confirm them in the
        official notice on{" "}
        <a href="https://www.hec.gov.pk" target="_blank" rel="noopener noreferrer" className="font-semibold underline">
          hec.gov.pk
        </a>{" "}
        and the ETC portal{" "}
        <a href="https://etc.hec.gov.pk" target="_blank" rel="noopener noreferrer" className="font-semibold underline">
          etc.hec.gov.pk
        </a>
        .
      </span>
    </p>
  );
}
