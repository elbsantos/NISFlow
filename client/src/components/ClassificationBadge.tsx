import React from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { AlertCircle, CheckCircle2, Shield } from "lucide-react";

interface ClassificationBadgeProps {
  classification: "ESSENCIAL" | "IMPORTANTE" | "PENDING";
  confidence?: number;
  riskLevel?: "BAIXO" | "MÉDIO" | "ALTO" | "CRÍTICO";
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function ClassificationBadge({
  classification,
  confidence,
  riskLevel,
  className,
  size = "md",
}: ClassificationBadgeProps) {
  const classificationStyles = {
    ESSENCIAL: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200 border-red-300 dark:border-red-700",
    IMPORTANTE: "bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-200 border-yellow-300 dark:border-yellow-700",
    PENDING: "bg-gray-100 text-gray-800 dark:bg-gray-950 dark:text-gray-200 border-gray-300 dark:border-gray-700",
  };

  const riskStyles = {
    BAIXO: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200",
    MÉDIO: "bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-200",
    ALTO: "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-200",
    CRÍTICO: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
  };

  const sizeStyles = {
    sm: "text-xs px-2 py-1",
    md: "text-sm px-3 py-1.5",
    lg: "text-base px-4 py-2",
  };

  const getIcon = () => {
    switch (classification) {
      case "ESSENCIAL":
        return <AlertCircle className="h-4 w-4 mr-1" />;
      case "IMPORTANTE":
        return <Shield className="h-4 w-4 mr-1" />;
      case "PENDING":
        return <CheckCircle2 className="h-4 w-4 mr-1" />;
    }
  };

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-center gap-2">
        <Badge
          variant="outline"
          className={cn(
            "flex items-center font-semibold border",
            classificationStyles[classification],
            sizeStyles[size]
          )}
        >
          {getIcon()}
          {classification}
        </Badge>

        {confidence && (
          <span className="text-xs font-medium text-muted-foreground">
            {Math.round(confidence)}% confiança
          </span>
        )}
      </div>

      {riskLevel && (
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">Nível de Risco:</span>
          <Badge
            variant="outline"
            className={cn(
              "font-semibold border",
              riskStyles[riskLevel],
              sizeStyles["sm"]
            )}
          >
            {riskLevel}
          </Badge>
        </div>
      )}
    </div>
  );
}

export default ClassificationBadge;
