import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

import type { VerdictStat } from '@/types';

interface VerdictPieProps {
  verdicts: VerdictStat[];
}

const VERDICT_LABELS: Record<string, string> = {
  OK: 'Accepted',
  WRONG_ANSWER: 'Wrong Answer',
  TIME_LIMIT_EXCEEDED: 'TLE',
  MEMORY_LIMIT_EXCEEDED: 'MLE',
  RUNTIME_ERROR: 'Runtime Error',
  COMPILATION_ERROR: 'Compile Error',
  CHALLENGED: 'Challenged',
  SKIPPED: 'Skipped',
  REJECTED: 'Rejected',
  FAILED: 'Failed',
  PARTIAL: 'Partial',
  PRESENTATION_ERROR: 'Presentation',
  IDLENESS_LIMIT_EXCEEDED: 'Idleness LE',
  SECURITY_VIOLATED: 'Security',
  CRASHED: 'Crashed',
};

const VERDICT_COLORS: Record<string, string> = {
  OK: '#10b981',
  WRONG_ANSWER: '#ef4444',
  TIME_LIMIT_EXCEEDED: '#f59e0b',
  MEMORY_LIMIT_EXCEEDED: '#f97316',
  RUNTIME_ERROR: '#ec4899',
  COMPILATION_ERROR: '#6b7280',
  CHALLENGED: '#8b5cf6',
  PARTIAL: '#3b82f6',
};

export function VerdictPie({ verdicts }: VerdictPieProps) {
  const data = verdicts
    .filter((v) => v.count > 0)
    .map((v) => ({
      name: VERDICT_LABELS[v.verdict] ?? v.verdict,
      value: v.count,
      color: VERDICT_COLORS[v.verdict] ?? '#94a3b8',
    }));

  if (data.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center text-muted-foreground text-sm">
        No submission data available
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          cx="50%"
          cy="45%"
          innerRadius={55}
          outerRadius={85}
          paddingAngle={2}
        >
          {data.map((entry) => (
            <Cell key={entry.name} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip formatter={(value: number) => [value.toLocaleString(), 'Submissions']} />
        <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}
