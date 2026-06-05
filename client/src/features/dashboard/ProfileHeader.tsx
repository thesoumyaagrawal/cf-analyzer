import { Award, CheckCircle2, TrendingUp, Trophy } from 'lucide-react';

import { formatPercent, formatRating, ratingToColor } from '@/lib/utils';
import type { CFProfile, CFStats } from '@/types';

interface ProfileHeaderProps {
  profile: CFProfile;
  stats: CFStats;
}

function StatPill({
  icon: Icon,
  label,
  value,
  valueStyle,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  valueStyle?: React.CSSProperties;
}) {
  return (
    <div className="flex flex-col items-center gap-0.5 rounded-xl border border-border/60 bg-card px-4 py-3 min-w-[90px]">
      <Icon className="h-4 w-4 text-muted-foreground mb-0.5" />
      <span className="text-base font-bold leading-none" style={valueStyle}>
        {value}
      </span>
      <span className="text-[10px] text-muted-foreground uppercase tracking-wide mt-0.5">{label}</span>
    </div>
  );
}

export function ProfileHeader({ profile, stats }: ProfileHeaderProps) {
  const ratingColor = ratingToColor(profile.rating);
  const peakColor = ratingToColor(profile.maxRating);

  return (
    <div className="relative overflow-hidden rounded-xl border border-border/60 bg-card">
      {/* Gradient banner */}
      <div
        className="absolute inset-x-0 top-0 h-24 opacity-20"
        style={{
          background: `linear-gradient(135deg, ${ratingColor}40, transparent 70%)`,
        }}
      />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

      <div className="relative flex flex-col gap-5 p-5 sm:flex-row sm:items-center">
        {/* Avatar with glow ring */}
        <div className="relative shrink-0">
          <div
            className="absolute inset-0 rounded-full blur-md opacity-40"
            style={{ background: ratingColor }}
          />
          <img
            src={profile.avatar}
            alt={profile.handle}
            className="relative h-20 w-20 rounded-full border-2 object-cover"
            style={{ borderColor: `${ratingColor}60` }}
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                'https://codeforces.com/s/0/images/icons/user-64.png';
            }}
          />
        </div>

        {/* Name + rank */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-baseline gap-2 mb-1">
            <h2 className="text-2xl font-bold tracking-tight truncate">{profile.handle}</h2>
            <span className="text-2xl font-bold" style={{ color: ratingColor }}>
              {formatRating(profile.rating)}
            </span>
            <span
              className="rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize border"
              style={{
                color: ratingColor,
                backgroundColor: `${ratingColor}15`,
                borderColor: `${ratingColor}30`,
              }}
            >
              {profile.rank}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>Peak:</span>
            <span className="font-semibold" style={{ color: peakColor }}>
              {formatRating(profile.maxRating)}
            </span>
            <span className="capitalize">({profile.maxRank})</span>
          </div>
        </div>

        {/* Stat pills */}
        <div className="flex flex-wrap gap-2 sm:gap-2.5">
          <StatPill
            icon={CheckCircle2}
            label="Solved"
            value={stats.totalSolved.toLocaleString()}
            valueStyle={{ color: 'hsl(var(--foreground))' }}
          />
          <StatPill
            icon={Award}
            label="AC Rate"
            value={formatPercent(stats.acRate)}
            valueStyle={{ color: 'hsl(142 76% 50%)' }}
          />
          <StatPill
            icon={Trophy}
            label="Submissions"
            value={stats.totalSubmissions.toLocaleString()}
            valueStyle={{ color: 'hsl(var(--foreground))' }}
          />
        </div>
      </div>
    </div>
  );
}
