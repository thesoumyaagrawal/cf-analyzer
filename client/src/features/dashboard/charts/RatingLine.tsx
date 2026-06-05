import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { ratingToColor } from '@/lib/utils';
import type { RatingHistoryEntry } from '@/types';

interface RatingLineProps {
  ratingHistory: RatingHistoryEntry[];
  currentRating: number;
}

export function RatingLine({ ratingHistory, currentRating }: RatingLineProps) {
  if (ratingHistory.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center text-muted-foreground text-sm">
        No rating history available
      </div>
    );
  }

  const data = ratingHistory.map((e) => ({
    date: new Date(e.ratingUpdateTimeSeconds * 1000).toLocaleDateString('en-US', {
      month: 'short',
      year: '2-digit',
    }),
    rating: e.newRating,
    contest: e.contestName,
  }));

  const color = ratingToColor(currentRating);

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data} margin={{ top: 10, right: 10, bottom: 10, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 11 }}
          interval={Math.max(1, Math.floor(data.length / 8))}
        />
        <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11 }} width={45} />
        <Tooltip
          formatter={(value: number) => [value, 'Rating']}
          labelFormatter={(_label, payload) =>
            payload?.[0]?.payload?.contest ?? _label
          }
        />
        <Line
          type="monotone"
          dataKey="rating"
          stroke={color}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
