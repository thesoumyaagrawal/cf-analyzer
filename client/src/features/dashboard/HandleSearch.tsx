import { useState } from 'react';

import { Loader2, Search } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { HANDLE_REGEX } from '@/lib/constants';

interface HandleSearchProps {
  onSearch: (handle: string) => void;
  isLoading: boolean;
  defaultValue?: string;
}

export function HandleSearch({ onSearch, isLoading, defaultValue }: HandleSearchProps) {
  const [value, setValue] = useState(defaultValue ?? '');
  const [error, setError] = useState('');

  const submit = () => {
    const trimmed = value.trim();
    if (!trimmed) {
      setError('Please enter a Codeforces handle');
      return;
    }
    if (!HANDLE_REGEX.test(trimmed)) {
      setError('Handle must be 3-24 characters: letters, digits, _, -, .');
      return;
    }
    setError('');
    onSearch(trimmed);
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="h-11 pl-10 text-base bg-card border-border/60 focus:border-primary/50 focus:ring-primary/20 placeholder:text-muted-foreground/50 transition-colors"
            placeholder="Enter Codeforces handle (e.g. tourist)"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
          />
        </div>
        <Button
          onClick={submit}
          disabled={isLoading}
          className="h-11 px-6 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-lg shadow-primary/20 transition-all hover:shadow-primary/30"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Analysing…
            </>
          ) : (
            'Analyse'
          )}
        </Button>
      </div>
      {error && <p className="text-xs text-destructive pl-1">{error}</p>}
    </div>
  );
}
