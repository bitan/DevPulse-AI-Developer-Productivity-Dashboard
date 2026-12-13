/**
 * Empty state for search results
 * Shows when search query returns no results
 */

import { Search } from "lucide-react";

interface EmptySearchProps {
  query: string;
  onClear?: () => void;
}

export function EmptySearch({ query, onClear }: EmptySearchProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 md:py-16 px-4">
      {/* Icon */}
      <div className="mb-6">
        <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-muted flex items-center justify-center">
          <Search className="w-8 h-8 md:w-10 md:h-10 text-muted-foreground" />
        </div>
      </div>

      {/* Content */}
      <div className="max-w-sm text-center">
        <h3 className="text-lg md:text-xl font-bold text-foreground mb-2">
          No results found
        </h3>
        <p className="text-sm md:text-base text-muted-foreground mb-6">
          No matches for{" "}
          <span className="font-mono font-semibold text-foreground">"{query}"</span>
        </p>

        {/* Suggestions */}
        <div className="bg-blue-500/5 border border-blue-500/20 rounded-lg p-4 text-left">
          <p className="text-xs md:text-sm font-medium text-foreground mb-2">
            💡 Try:
          </p>
          <ul className="text-xs md:text-sm text-muted-foreground space-y-1 list-disc list-inside">
            <li>Different keywords</li>
            <li>Shorter search terms</li>
            <li>Check spelling</li>
          </ul>
        </div>

        {/* Action */}
        {onClear && (
          <button
            onClick={onClear}
            className="mt-6 text-xs md:text-sm text-primary hover:text-primary/80 font-medium transition-colors"
          >
            Clear search
          </button>
        )}
      </div>
    </div>
  );
}
