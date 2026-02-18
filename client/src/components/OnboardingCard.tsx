import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface OnboardingCardProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  step?: number;
  totalSteps?: number;
  children?: React.ReactNode;
  className?: string;
  variant?: "default" | "success" | "warning" | "error";
}

export function OnboardingCard({
  title,
  description,
  icon,
  step,
  totalSteps,
  children,
  className,
  variant = "default",
}: OnboardingCardProps) {
  const variantStyles = {
    default: "border-border bg-card",
    success: "border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950",
    warning: "border-yellow-200 bg-yellow-50 dark:border-yellow-900 dark:bg-yellow-950",
    error: "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950",
  };

  return (
    <Card className={cn(variantStyles[variant], "transition-all duration-300 hover:shadow-lg", className)}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            {icon && <div className="mt-1 flex-shrink-0">{icon}</div>}
            <div className="flex-1">
              <CardTitle className="text-lg">{title}</CardTitle>
              {description && <CardDescription className="mt-1">{description}</CardDescription>}
            </div>
          </div>
          {step && totalSteps && (
            <div className="flex-shrink-0 rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
              {step}/{totalSteps}
            </div>
          )}
        </div>
      </CardHeader>
      {children && <CardContent>{children}</CardContent>}
    </Card>
  );
}

export default OnboardingCard;
