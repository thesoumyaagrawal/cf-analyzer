import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import type { RatingBucket } from '@/types';

interface DifficultyHistProps {
  ratingBuckets: RatingBucket[];
}

function bucketColor(bucket: string): string {
  const lo = parseInt(bucket, 10);
  if (lo < 1200) return '#10b981';
  if (lo < 1600) return '#3b82f6';
  if (lo < 2000) return '#6366f1';
  if (lo < 2400) return '#8b5cf6';
  return '#ef4444';
}

export function DifficultyHist({ ratingBuckets }: DifficultyHistProps) {
  const nonEmpty = ratingBuckets.filter((b) => b.count > 0);

  if (nonEmpty.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center text-muted-foreground text-sm">
        No solved problems found
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart
        data={ratingBuckets}
        margin={{ top: 10, right: 10, bottom: 55, left: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} vertical={false} />
        <XAxis
          dataKey="bucket"
          tick={{ fontSize: 10 }}
          angle={-45}
          textAnchor="end"
          interval={0}
        />
        <YAxis tick={{ fontSize: 11 }} allowDecimals={false} width={30} />
        <Tooltip formatter={(value: number) => [value, 'Solved']} />
        <Bar dataKey="count" name="Solved" radius={[3, 3, 0, 0]}>
          {ratingBuckets.map((b) => (
            <Cell
              key={b.bucket}
              fill={bucketColor(b.bucket)}
              opacity={b.count === 0 ? 0.2 : 0.85}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
