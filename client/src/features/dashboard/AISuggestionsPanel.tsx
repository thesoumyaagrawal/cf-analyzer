import {
  AlertCircle,
  BookOpen,
  Bot,
  Calendar,
  Flame,
  Lightbulb,
  Swords,
  Target,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ratingToColor } from '@/lib/utils';
import type { AISuggestions } from '@/types';

interface AISuggestionsPanelProps {
  suggestions: AISuggestions | null;
  isLoading: boolean;
}

function Section({ icon: Icon, title, children, className = '' }: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`space-y-2 ${className}`}>
      <h4 className="flex items-center gap-1.5 text-sm font-semibold">
        <Icon className="h-4 w-4 text-primary" />
        {title}
      </h4>
      {children}
    </div>
  );
}

export function AISuggestionsPanel({ suggestions, isLoading }: AISuggestionsPanelProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-primary" />
          AI Coaching Report
          {suggestions?.isFallback && (
            <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-xs font-normal text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
              rule-based
            </span>
          )}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {isLoading && (
          <div className="space-y-3">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        )}

        {!isLoading && !suggestions && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <AlertCircle className="h-4 w-4" />
            AI coaching unavailable
          </div>
        )}

        {suggestions && !isLoading && (
          <div className="space-y-6">

            {/* Overall advice — full width callout */}
            <div className="rounded-lg border-l-4 border-primary bg-primary/5 px-4 py-3">
              <p className="text-sm leading-relaxed">{suggestions.overallAdvice}</p>
            </div>

            {/* Row 1: Weak tags + Strong tags */}
            <div className="grid gap-6 lg:grid-cols-2">

              {/* Weak tags */}
              <Section icon={TrendingDown} title="Weak Areas — Focus Here">
                <div className="space-y-3">
                  {suggestions.weakTags.map((wt) => (
                    <div
                      key={wt.tag}
                      className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm">{wt.tag}</span>
                        <span
                          className="text-xs font-bold px-2 py-0.5 rounded-full"
                          style={{
                            color: ratingToColor(wt.suggestedRating),
                            backgroundColor: `${ratingToColor(wt.suggestedRating)}18`,
                          }}
                        >
                          Practice at {wt.suggestedRating}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">{wt.reason}</p>
                      <div className="flex items-start gap-1.5">
                        <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                        <p className="text-xs">{wt.studyTip}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Section>

              {/* Right column — strengths + recommended rating */}
              <div className="space-y-4">

                {/* Strong tags */}
                {suggestions.strongTags.length > 0 && (
                  <Section icon={TrendingUp} title="Strengths">
                    <div className="flex flex-wrap gap-2">
                      {suggestions.strongTags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </Section>
                )}

                {/* Recommended rating */}
                <Section icon={Target} title="Recommended Problem Rating">
                  <div className="flex items-center gap-3">
                    <span
                      className="text-3xl font-bold"
                      style={{ color: ratingToColor(suggestions.recommendedProblemRating.min) }}
                    >
                      {suggestions.recommendedProblemRating.min}
                    </span>
                    <span className="text-muted-foreground">—</span>
                    <span
                      className="text-3xl font-bold"
                      style={{ color: ratingToColor(suggestions.recommendedProblemRating.max) }}
                    >
                      {suggestions.recommendedProblemRating.max}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">Target this difficulty range for maximum growth</p>
                </Section>

                {/* Contest strategy */}
                <Section icon={Swords} title="Contest Strategy">
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {suggestions.contestStrategy}
                  </p>
                </Section>
              </div>
            </div>

            {/* Practice routine */}
            <Section icon={BookOpen} title="Daily Practice Routine">
              <div className="rounded-lg bg-muted/50 px-4 py-3">
                <p className="text-sm leading-relaxed">{suggestions.practiceRoutine}</p>
              </div>
            </Section>

            {/* 2-week plan — visual timeline */}
            <Section icon={Calendar} title="2-Week Training Plan">
              <div className="space-y-2">
                {suggestions.twoWeekPlan.map((item) => (
                  <div key={item.day} className="flex gap-3">
                    {/* Day badge */}
                    <div className="flex flex-col items-center">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                        {item.day}
                      </div>
                      {item.day !== suggestions.twoWeekPlan[suggestions.twoWeekPlan.length - 1].day && (
                        <div className="mt-1 w-px flex-1 bg-border" />
                      )}
                    </div>

                    {/* Content */}
                    <div className="pb-4 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-sm font-semibold capitalize">{item.focus}</span>
                        <span className="flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                          <Flame className="h-3 w-3" />
                          {item.problemCount} {item.problemCount === 1 ? 'problem' : 'problems'}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{item.task}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Section>

          </div>
        )}
      </CardContent>
    </Card>
  );
}
