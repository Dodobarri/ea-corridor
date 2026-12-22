import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="mt-6 first:mt-0">
      <h3 id={id} className="text-sm font-semibold text-foreground">
        {title}
      </h3>
      <div className="mt-2 max-w-[62ch] space-y-2 text-sm leading-relaxed text-foreground">
        {children}
      </div>
    </section>
  );
}

export function MethodologySheet({
  open,
  onOpenChange,
  modal = true,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  modal?: boolean;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange} modal={modal}>
      <SheetContent
        side="right"
        className="overflow-y-auto sm:max-w-lg"
        onPointerDownOutside={(event) => {
          if (event.target instanceof Element && event.target.closest("[data-walkthrough-ui]")) {
            event.preventDefault();
          }
        }}
      >
        <SheetHeader>
          <SheetTitle>Ontology &amp; Method</SheetTitle>
          <SheetDescription>
            How this frozen case file was built, who edited it, and what remains unimplemented.
          </SheetDescription>
        </SheetHeader>
        <div className="mt-6 pb-6">
          <Section id="case-scope" title="Case scope">
            <p>
              One frozen illustrative case file: the cobalt value chain under the export quota
              regime from ARECOMS, the Democratic Republic of the Congo (DRC) strategic-minerals
              regulator. The 2026 total is 96,600 t (87,000 t base plus 9,600 t strategic reserve);
              2027 is subject to quarterly adjustments. 92 source-linked signals are frozen as of 29
              January 2026. The corpus and source reviews are AI-assisted; no human or domain-expert
              validation has occurred.
            </p>
            <p>
              The prototype links signals to chain nodes, KPIs, scenarios and recommended options so
              a reviewer can inspect the reasoning. It does not provide live monitoring, forecasting
              or operational decisions.
            </p>
          </Section>

          <Section id="team" title="Origin &amp; current edition">
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <span className="font-medium">Origin:</span> the original hackathon team; teammate
                names are omitted pending consent.
              </li>
              <li>
                <span className="font-medium">Current edition:</span> Edoardo Barca, from CORRIDOR
                Project — sole editor; directed and reviewed AI-assisted coding changes.
              </li>
              <li>
                <span className="font-medium">Evidence review:</span> AI-assisted agent reviews; no
                human or domain-expert validation has occurred.
              </li>
            </ul>
          </Section>

          <Section id="ontology" title="Relational ontology">
            <p>The data model is a simple chain, not a black box:</p>
            <ol className="list-decimal space-y-1 pl-5">
              <li>
                <span className="font-medium">Signal</span>: an observed event with a family
                (Political, Societal, In-Country, Out-of-Country), a confidence level (High, Medium,
                Estimate), a direction (Risk-up / Risk-down) and a{" "}
                <span className="font-mono text-xs">source_url</span> for source inspection.
              </li>
              <li>
                <span className="font-medium">ChainNode</span>: one stage (Mine → Corridor → Refiner
                → Plant) inside a <span className="font-mono text-xs">ChainMapRow</span> supply pool
                (DRC hydroxide, Indonesian MHP, recycled units).
              </li>
              <li>
                <span className="font-medium">KPI</span> (key performance indicator): six indicators
                with analyst-assigned green / yellow / red statuses and trigger text. Statuses are
                illustrations, not live computations.
              </li>
              <li>
                <span className="font-medium">Scenario</span>: escalation stages with explicit
                analyst-assigned triggers and recommended chain moves; decide-by, owner and
                lead-time fields are unset.
              </li>
            </ol>
          </Section>

          <Section id="pipeline" title="Future ingestion & auditability options (not implemented)">
            <p>
              V1 of this prototype runs on a curated static JSON baseline (
              <span className="font-mono text-xs">caseData.json</span>). Signals store source links;
              derived values and AI-assisted classifications are labeled separately. AI-assisted
              reviews have recorded an outcome for all 92 signals: 76 source inspections with
              narrowed claims (60 as stated and 16 wording-correction outcomes, all applied), 16
              historical blocked outcomes, and 0 rejected. Two blocked sources have approved
              corrected URLs; 14 access-blocked outcomes remain unresolved. These are AI-assisted
              reviews only: no human or domain-expert validation has occurred, and the latest 80
              rows have no independent replication.
            </p>
            <p>Possible V2 ladder, in order of auditability (none is implemented):</p>
            <ol className="list-decimal space-y-1 pl-5">
              <li>
                Deterministic entity/keyword rules over allowlisted sources: highest auditability,
                lowest recall.
              </li>
              <li>
                Classical natural language processing (NLP), named-entity recognition (NER) and
                semantic embeddings, which could handle phrasing drift but would require evaluation.
              </li>
              <li>
                Schema-constrained extraction, which could anchor outputs to{" "}
                <span className="font-mono text-xs">source_url</span> for human review.
              </li>
            </ol>
            <p className="pt-2 text-xs text-muted-foreground">
              Planned V2 upgrades: pool-level foreign keys on signals (separating DRC, Indonesia and
              EU corridors), weighted signal-to-KPI scoring, and licensed weekly price series.
            </p>
          </Section>
        </div>
      </SheetContent>
    </Sheet>
  );
}
