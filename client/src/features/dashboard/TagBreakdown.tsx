import { Tag } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatPercent, tagStrengthColor } from '@/lib/utils';
import type { TagStat } from '@/types';

interface TagBreakdownProps {
  tags: TagStat[];
  totalSolved: number;
}

export function TagBreakdown({ tags, totalSolved }: TagBreakdownProps) {
  const sorted = [...tags].sort((a, b) => b.solved - a.solved);

  return (
    <Card className="card-accent">
      <CardHeader className="pb-3 pt-4 px-5">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            <Tag className="h-3.5 w-3.5 text-primary" />
            Problems Solved by Tag
          </CardTitle>
          <div className="text-right">
            <span className="text-2xl font-bold">{totalSolved.toLocaleString()}</span>
            <span className="ml-1.5 text-sm font-normal text-muted-foreground">total</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-5">
        <div className="grid grid-cols-1 gap-1 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((tag) => {
            const color = tagStrengthColor(tag.acRate, tag.solved);
            return (
              <div
                key={tag.tag}
                className="group flex items-center justify-between rounded-lg px-3 py-2 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                  <span className="truncate text-sm font-medium">{tag.tag}</span>
                </div>
                <div className="ml-3 shrink-0 flex items-baseline gap-1">
                  <span className="text-sm font-bold">{tag.solved}</span>
                  <span className="text-xs text-muted-foreground">
                    ({formatPercent(tag.acRate, 0)})
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex items-center gap-4 border-t border-border/50 pt-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Strong
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-500" /> Mid
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-red-500" /> Weak
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
