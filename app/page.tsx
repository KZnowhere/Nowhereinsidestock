import { MarketBoard } from "@/components/dashboard/MarketBoard";
import { ResearchOverview } from "@/components/dashboard/ResearchOverview";
import { PageShell } from "@/components/ui/PageShell";

export default function HomePage() {
  return <PageShell size="wide" className="space-y-7">
    <MarketBoard />
    <ResearchOverview />
  </PageShell>;
}
