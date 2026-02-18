import React from "react";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface OnboardingProgressProps {
  currentStep: number;
  totalSteps: number;
  steps?: string[];
  className?: string;
}

export function OnboardingProgress({
  currentStep,
  totalSteps,
  steps,
  className,
}: OnboardingProgressProps) {
  const percentage = (currentStep / totalSteps) * 100;

  return (
    <div className={cn("w-full space-y-4", className)}>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <Progress value={percentage} className="h-2" />
        </div>
        <div className="ml-4 text-sm font-medium text-muted-foreground">
          {currentStep} de {totalSteps}
        </div>
      </div>

      {steps && steps.length > 0 && (
        <div className="flex gap-2">
          {steps.map((step, index) => {
            const stepNumber = index + 1;
            const isCompleted = stepNumber < currentStep;
            const isCurrent = stepNumber === currentStep;

            return (
              <div
                key={index}
                className={cn(
                  "flex flex-1 flex-col items-center gap-2",
                  "transition-all duration-300"
                )}
              >
                <div
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full font-semibold text-sm",
                    isCompleted && "bg-green-500 text-white",
                    isCurrent && "bg-primary text-primary-foreground ring-2 ring-primary ring-offset-2",
                    !isCompleted && !isCurrent && "bg-muted text-muted-foreground"
                  )}
                >
                  {isCompleted ? "✓" : stepNumber}
                </div>
                <span
                  className={cn(
                    "text-center text-xs font-medium line-clamp-2",
                    isCurrent && "text-primary",
                    isCompleted && "text-green-600 dark:text-green-400",
                    !isCompleted && !isCurrent && "text-muted-foreground"
                  )}
                >
                  {step}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default OnboardingProgress;
