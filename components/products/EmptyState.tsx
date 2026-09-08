import React from "react";
import { Sparkles, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface EmptyStateProps {
  onReset: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ onReset }) => {
  return (
    <div className="py-16 px-6 text-center max-w-md mx-auto bg-cream-50 rounded-2xl border border-cocoa-900/10 shadow-soft my-10 space-y-4">
      <div className="w-12 h-12 rounded-full bg-cream-200 mx-auto flex items-center justify-center text-cocoa-700">
        <Sparkles className="w-5 h-5" />
      </div>

      <div className="space-y-1">
        <h3 className="font-serif text-2xl text-cocoa-950 font-normal">
          No brownies found.
        </h3>
        <p className="text-sm text-cocoa-800/80">
          Try another flavour or browse the full collection.
        </p>
      </div>

      <div className="pt-2">
        <Button
          onClick={onReset}
          variant="secondary"
          size="sm"
          className="gap-2"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>View All Brownies</span>
        </Button>
      </div>
    </div>
  );
};
