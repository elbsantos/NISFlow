import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Lightbulb, AlertCircle, CheckCircle2, Clock } from "lucide-react";

interface RecommendationCardProps {
  title: string;
  description: string;
  priority?: "BAIXA" | "MÉDIA" | "ALTA" | "CRÍTICA";
  category?: string;
  actionItems?: string[];
  timeframe?: string;
  className?: string;
}

export function RecommendationCard({
  title,
  description,
  priority = "MÉDIA",
  category,
  actionItems,
  timeframe,
  className,
}: RecommendationCardProps) {
  const priorityStyles = {
    BAIXA: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200",
    MÉDIA: "bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-200",
    ALTA: "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-200",
    CRÍTICA: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
  };

  const getPriorityIcon = () => {
    switch (priority) {
      case "BAIXA":
        return <CheckCircle2 className="h-4 w-4" />;
      case "MÉDIA":
        return <AlertCircle className="h-4 w-4" />;
      case "ALTA":
      case "CRÍTICA":
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  return (
    <Card className={cn("transition-all duration-300 hover:shadow-md", className)}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 flex-1">
            <Lightbulb className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <CardTitle className="text-base">{title}</CardTitle>
              <CardDescription className="mt-1">{description}</CardDescription>
            </div>
          </div>
          <Badge className={cn("flex-shrink-0", priorityStyles[priority])}>
            {getPriorityIcon()}
            <span className="ml-1">{priority}</span>
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {category && (
            <Badge variant="secondary" className="text-xs">
              {category}
            </Badge>
          )}
          {timeframe && (
            <Badge variant="outline" className="text-xs flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {timeframe}
            </Badge>
          )}
        </div>

        {actionItems && actionItems.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-foreground">Ações Recomendadas:</p>
            <ul className="space-y-1">
              {actionItems.map((item, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <span className="flex-shrink-0 mt-1 h-1.5 w-1.5 rounded-full bg-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default RecommendationCard;
