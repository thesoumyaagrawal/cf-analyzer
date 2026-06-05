import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

import type { TagStat } from '@/types';

interface TagRadarProps {
  tags: TagStat[];
}

export function TagRadar({ tags }: TagRadarProps) {
  const data = [...tags]
    .sort((a, b) => b.solved + b.attempted - (a.solved + a.attempted))
    .slice(0, 8)
    .map((t) => ({
      tag: t.tag.length > 14 ? t.tag.slice(0, 14) + '…' : t.tag,
      acRate: Math.round(t.acRate * 100),
      solved: t.solved,
    }));

  if (data.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center text-muted-foreground text-sm">
        No tag data available
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <RadarChart data={data} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
        <PolarGrid strokeOpacity={0.3} />
        <PolarAngleAxis dataKey="tag" tick={{ fontSize: 11, fill: 'currentColor' }} />
        <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 9 }} tickCount={4} />
        <Radar
          dataKey="acRate"
          name="AC Rate %"
          fill="#6366f1"
          fillOpacity={0.3}
          stroke="#6366f1"
          strokeWidth={2}
        />
        <Tooltip formatter={(v) => [`${v}%`, 'AC Rate']} />
      </RadarChart>
    </ResponsiveContainer>
  );
}
