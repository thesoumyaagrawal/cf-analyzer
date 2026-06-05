import { useState } from 'react';

import { Search } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useAnalysis } from '@/hooks/useCFData';
import { HANDLE_REGEX } from '@/lib/constants';
import { formatPercent, formatRating, ratingToColor } from '@/lib/utils';
import type { AnalysisPayload } from '@/types';

// ─── Handle pair input ────────────────────────────────────────────────────────

interface HandlePairInputProps {
  onCompare: (a: string, b: string) => void;
}

function HandlePairInput({ onCompare }: HandlePairInputProps) {
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [error, setError] = useState('');

  const submit = () => {
    const ta = a.trim();
    const tb = b.trim();
    if (!HANDLE_REGEX.test(ta) || !HANDLE_REGEX.test(tb)) {
      setError('Both handles must be valid (3-24 chars: letters, digits, _, -, .)');
      return;
    }
    if (ta.toLowerCase() === tb.toLowerCase()) {
      setError('Enter two different handles');
      return;
    }
    setError('');
    onCompare(ta, tb);
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          placeholder="Handle A (e.g. tourist)"
          value={a}
          onChange={(e) => setA(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
        />
        <Input
          placeholder="Handle B (e.g. Um_nik)"
          value={b}
          onChange={(e) => setB(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
        />
        <Button onClick={submit} className="shrink-0">
          <Search className="mr-2 h-4 w-4" />
          Compare
        </Button>
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

// ─── Mini profile card ────────────────────────────────────────────────────────

function MiniProfile({ data }: { data: AnalysisPayload }) {
  const { profile, stats } = data;
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <img
        src={profile.avatar}
        alt={profile.handle}
        className="h-16 w-16 rounded-full border object-cover"
        onError={(e) => {
          (e.target as HTMLImageElement).src =
            'https://codeforces.com/s/0/images/icons/user-64.png';
        }}
      />
      <div>
        <p className="text-lg font-bold">{profile.handle}</p>
        <p className="text-sm font-semibold" style={{ color: ratingToColor(profile.rating) }}>
          {formatRating(profile.rating)}
        </p>
        <p className="text-xs capitalize text-muted-foreground">{profile.rank}</p>
      </div>
      <div className="grid w-full grid-cols-2 gap-2 text-sm">
        <div className="rounded-md bg-muted p-2">
          <p className="text-lg font-bold">{stats.totalSolved}</p>
          <p className="text-xs text-muted-foreground">Solved</p>
        </div>
        <div className="rounded-md bg-muted p-2">
          <p className="text-lg font-bold">{formatPercent(stats.acRate, 0)}</p>
          <p className="text-xs text-muted-foreground">AC Rate</p>
        </div>
      </div>
    </div>
  );
}

// ─── Tag comparison table ─────────────────────────────────────────────────────

function TagTable({ dataA, dataB, handleA, handleB }: {
  dataA: AnalysisPayload;
  dataB: AnalysisPayload;
  handleA: string;
  handleB: string;
}) {
  const tagsA = new Map(dataA.tags.map((t) => [t.tag, t]));
  const tagsB = new Map(dataB.tags.map((t) => [t.tag, t]));

  const allTags = [...new Set([...tagsA.keys(), ...tagsB.keys()])]
    .filter((tag) => tagsA.has(tag) && tagsB.has(tag))
    .sort((a, b) => {
      const totalA = (tagsA.get(a)?.solved ?? 0) + (tagsB.get(a)?.solved ?? 0);
      const totalB = (tagsA.get(b)?.solved ?? 0) + (tagsB.get(b)?.solved ?? 0);
      return totalB - totalA;
    })
    .slice(0, 12);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-muted-foreground">
            <th className="pb-2 text-left font-medium">{handleA}</th>
            <th className="pb-2 text-center font-medium">Tag</th>
            <th className="pb-2 text-right font-medium">{handleB}</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {allTags.map((tag) => {
            const a = tagsA.get(tag);
            const b = tagsB.get(tag);
            const aRate = a ? Math.round(a.acRate * 100) : 0;
            const bRate = b ? Math.round(b.acRate * 100) : 0;
            const aWins = aRate > bRate;
            const bWins = bRate > aRate;
            return (
              <tr key={tag}>
                <td className={`py-2 text-left font-medium ${aWins ? 'text-emerald-500' : ''}`}>
                  {a ? `${aRate}% (${a.solved})` : '—'}
                </td>
                <td className="py-2 text-center text-xs text-muted-foreground">{tag}</td>
                <td className={`py-2 text-right font-medium ${bWins ? 'text-emerald-500' : ''}`}>
                  {b ? `${bRate}% (${b.solved})` : '—'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ─── Loading / error states ───────────────────────────────────────────────────

function LoadingCard() {
  return <div className="h-48 animate-pulse rounded-lg bg-muted" />;
}

function ErrorCard({ handle, message }: { handle: string; message: string }) {
  return (
    <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm">
      <span className="font-medium">{handle}:</span> {message}
    </div>
  );
}

function extractMessage(err: unknown): string {
  if (err && typeof err === 'object' && 'response' in err) {
    const res = (err as { response?: { data?: { message?: string } } }).response;
    if (res?.data?.message) return res.data.message;
  }
  if (err instanceof Error) return err.message;
  return 'Failed to load profile';
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function ComparePage() {
  const [handles, setHandles] = useState<[string, string] | null>(null);

  const queryA = useAnalysis(handles?.[0] ?? null);
  const queryB = useAnalysis(handles?.[1] ?? null);

  const isLoading = queryA.isLoading || queryB.isLoading;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Compare</h1>

      <HandlePairInput onCompare={(a, b) => setHandles([a, b])} />

      {!handles && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-20 text-center">
          <p className="text-sm text-muted-foreground">
            Enter two Codeforces handles above to compare their stats side by side.
          </p>
        </div>
      )}

      {handles && (
        <>
          {/* Profile cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {queryA.isLoading && <LoadingCard />}
            {queryA.error && !queryA.isLoading && (
              <ErrorCard handle={handles[0]} message={extractMessage(queryA.error)} />
            )}
            {queryA.data && !queryA.isLoading && (
              <Card>
                <CardContent className="pt-6">
                  <MiniProfile data={queryA.data} />
                </CardContent>
              </Card>
            )}

            {queryB.isLoading && <LoadingCard />}
            {queryB.error && !queryB.isLoading && (
              <ErrorCard handle={handles[1]} message={extractMessage(queryB.error)} />
            )}
            {queryB.data && !queryB.isLoading && (
              <Card>
                <CardContent className="pt-6">
                  <MiniProfile data={queryB.data} />
                </CardContent>
              </Card>
            )}
          </div>

          {/* Tag comparison */}
          {!isLoading && queryA.data && queryB.data && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                  Tag Comparison — AC Rate % (problems solved)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <TagTable
                  dataA={queryA.data}
                  dataB={queryB.data}
                  handleA={handles[0]}
                  handleB={handles[1]}
                />
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
