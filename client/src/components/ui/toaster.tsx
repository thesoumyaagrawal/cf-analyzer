import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

import { dismissToast, useToasts } from '@/lib/toast';
import { cn } from '@/lib/utils';

export function Toaster() {
  const toasts = useToasts();

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className={cn(
              'flex w-80 items-start gap-3 rounded-lg border p-4 shadow-lg',
              t.variant === 'destructive'
                ? 'border-destructive/30 bg-destructive/10 text-destructive'
                : t.variant === 'success'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                  : 'border bg-card text-card-foreground',
            )}
          >
            <div className="flex-1 space-y-0.5">
              <p className="text-sm font-semibold">{t.title}</p>
              {t.description && (
                <p className="text-xs text-muted-foreground">{t.description}</p>
              )}
            </div>
            <button
              className="mt-0.5 shrink-0 opacity-60 hover:opacity-100"
              onClick={() => dismissToast(t.id)}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
