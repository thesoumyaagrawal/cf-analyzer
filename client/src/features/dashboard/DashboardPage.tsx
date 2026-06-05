import { useState } from 'react';

import { useSearchParams } from 'react-router-dom';

import { AlertCircle, BarChart2, Bot, GitCompare, Sparkles, TrendingUp, Zap } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAnalysis, useSuggestions } from '@/hooks/useCFData';

import { AISuggestionsPanel } from './AISuggestionsPanel';
import { TagBreakdown } from './TagBreakdown';
import { DifficultyHist } from './charts/DifficultyHist';
import { RatingLine } from './charts/RatingLine';
import { TagRadar } from './charts/TagRadar';
import { VerdictPie } from './charts/VerdictPie';
import { HandleSearch } from './HandleSearch';
import { ProfileHeader } from './ProfileHeader';

function ChartCard({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon?: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <Card className="card-accent overflow-hidden">
      <CardHeader className="pb-2 pt-4 px-5">
        <CardTitle className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-widest">
          {Icon && <Icon className="h-3.5 w-3.5 text-primary" />}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0 pb-4">{children}</CardContent>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-[108px] animate-pulse rounded-xl bg-muted" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-[340px] animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
      <div className="h-48 animate-pulse rounded-xl bg-muted" />
    </div>
  );
}

const features = [
  { icon: BarChart2, label: 'Tag Breakdown' },
  { icon: TrendingUp, label: 'Rating History' },
  { icon: GitCompare, label: 'Head-to-Head Compare' },
  { icon: Bot, label: 'AI Coaching' },
];

function WelcomeCard() {
  return (
    <div className="dot-grid relative flex flex-col items-center justify-center rounded-xl border border-border/60 py-20 text-center overflow-hidden">
      {/* Soft radial glow behind heading */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="h-64 w-64 rounded-full bg-primary/5 blur-3xl" />
      </div>

      <div className="relative mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10">
        <Sparkles className="h-7 w-7 text-primary" />
      </div>

      <h3 className="relative mb-2 text-2xl font-bold gradient-text glow-primary">
        Analyse any Codeforces profile
      </h3>
      <p className="relative max-w-sm text-sm text-muted-foreground leading-relaxed mb-7">
        Enter a handle above to unlock tag strengths, rating history, difficulty distribution, and
        AI-powered coaching — all in one place.
      </p>

      <div className="relative flex flex-wrap justify-center gap-2">
        {features.map(({ icon: Icon, label }) => (
          <span
            key={label}
            className="flex items-center gap-1.5 rounded-full border border-border/60 bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground"
          >
            <Icon className="h-3.5 w-3.5 text-primary" />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

function ErrorCard({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
      <AlertCircle className="h-5 w-5 shrink-0 text-destructive" />
      <p>{message}</p>
    </div>
  );
}

function extractMessage(err: unknown): string {
  if (err && typeof err === 'object' && 'response' in err) {
    const res = (err as { response?: { data?: { message?: string } } }).response;
    if (res?.data?.message) return res.data.message;
  }
  if (err instanceof Error) return err.message;
  return 'Failed to load profile. Please check the handle and try again.';
}

export default function DashboardPage() {
  const [searchParams] = useSearchParams();
  const [activeHandle, setActiveHandle] = useState<string | null>(
    searchParams.get('handle'),
  );

  const { data, isLoading, error } = useAnalysis(activeHandle);
  const { data: suggestions, isLoading: suggestionsLoading } = useSuggestions(activeHandle);

  return (
    <div className="space-y-6">
      <HandleSearch
        onSearch={setActiveHandle}
        isLoading={isLoading}
        defaultValue={searchParams.get('handle') ?? undefined}
      />

      {!activeHandle && <WelcomeCard />}

      {isLoading && <DashboardSkeleton />}

      {error && !isLoading && <ErrorCard message={extractMessage(error)} />}

      {data && !isLoading && (
        <>
          <ProfileHeader profile={data.profile} stats={data.stats} />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <ChartCard title="Tag Strength (AC Rate)" icon={Zap}>
              <TagRadar tags={data.tags} />
            </ChartCard>

            <ChartCard title="Rating History" icon={TrendingUp}>
              <RatingLine
                ratingHistory={data.ratingHistory}
                currentRating={data.profile.rating}
              />
            </ChartCard>

            <ChartCard title="Problems by Difficulty" icon={BarChart2}>
              <DifficultyHist ratingBuckets={data.ratingBuckets} />
            </ChartCard>

            <ChartCard title="Verdict Distribution" icon={GitCompare}>
              <VerdictPie verdicts={data.verdicts} />
            </ChartCard>
          </div>

          <TagBreakdown tags={data.tags} totalSolved={data.stats.totalSolved} />

          <AISuggestionsPanel suggestions={suggestions ?? null} isLoading={suggestionsLoading} />
        </>
      )}
    </div>
  );
}
