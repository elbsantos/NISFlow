import React, { useEffect, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { ClassificationBadge } from "@/components/ClassificationBadge";
import { RecommendationCard } from "@/components/RecommendationCard";
import { OnboardingCard } from "@/components/OnboardingCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Loader2, Download, ArrowRight, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";

export default function OnboardingResultsPage() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [organizationId, setOrganizationId] = useState<number | null>(null);

  // Carregar organização do utilizador
  const orgQuery = trpc.organization.getOrganization.useQuery();

  useEffect(() => {
    if (orgQuery.data?.id) {
      setOrganizationId(orgQuery.data.id);
    }
  }, [orgQuery.data]);

  // Carregar classificação
  const classificationQuery = trpc.onboarding.getClassification.useQuery(
    { organizationId: organizationId || 0 },
    { enabled: !!organizationId }
  );

  const classification = classificationQuery.data;

  if (orgQuery.isLoading || classificationQuery.isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Carregando resultados...</p>
        </div>
      </div>
    );
  }

  if (!classification) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 p-4">
        <div className="max-w-2xl mx-auto py-12">
          <OnboardingCard
            title="Sem resultados disponíveis"
            description="Não foi possível carregar a classificação"
            variant="error"
          >
            <div className="flex gap-3">
              <Button onClick={() => navigate("/onboarding")}>
                Voltar ao Onboarding
              </Button>
            </div>
          </OnboardingCard>
        </div>
      </div>
    );
  }

  const confidencePercentage = Math.round(parseFloat(classification.confidence) * 100);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 p-4">
      <div className="max-w-4xl mx-auto py-8 space-y-8">
        {/* Cabeçalho com Classificação */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-8 w-8 text-green-600 dark:text-green-400" />
            <h1 className="text-3xl font-bold text-foreground">Classificação Concluída</h1>
          </div>
          <p className="text-lg text-muted-foreground">
            Sua organização foi analisada com sucesso. Aqui está o resultado da classificação:
          </p>
        </div>

        {/* Card Principal de Classificação */}
        <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10">
          <CardHeader className="pb-6">
            <CardTitle className="text-2xl">Resultado da Classificação</CardTitle>
            <CardDescription>
              Análise baseada em IA dos dados fornecidos
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Classificação</p>
                <ClassificationBadge
                  classification={
                    classification.classification === "ESSENCIAL" ? "ESSENCIAL" : "IMPORTANTE"
                  }
                  confidence={confidencePercentage}
                  riskLevel={
                    classification.riskLevel as "BAIXO" | "MÉDIO" | "ALTO" | "CRÍTICO"
                  }
                  size="lg"
                />
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Confiança da Análise</p>
                <div className="space-y-2">
                  <Progress value={confidencePercentage} className="h-3" />
                  <p className="text-2xl font-bold text-primary">{confidencePercentage}%</p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Setor</p>
                <p className="text-lg font-semibold text-foreground">
                  {classification.sectorAnalysis || "N/A"}
                </p>
              </div>
            </div>

            {classification.reasoning && (
              <div className="bg-muted/50 rounded-lg p-4 border border-border">
                <p className="text-sm font-semibold text-foreground mb-2">Justificação:</p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {classification.reasoning}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recomendações */}
        {classification.recommendedActions && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-foreground">Recomendações Personalizadas</h2>
            <p className="text-muted-foreground">
              Com base na sua classificação, recomendamos as seguintes ações:
            </p>

            <div className="grid grid-cols-1 gap-4">
              {(() => {
                try {
                  const actions = JSON.parse(classification.recommendedActions);
                  return Array.isArray(actions)
                    ? actions.map((action: any, index: number) => (
                        <RecommendationCard
                          key={index}
                          title={action.title || `Recomendação ${index + 1}`}
                          description={action.description || ""}
                          priority={action.priority || "MÉDIA"}
                          category={action.category}
                          actionItems={action.actionItems}
                          timeframe={action.timeframe}
                        />
                      ))
                    : null;
                } catch (e) {
                  return (
                    <RecommendationCard
                      title="Recomendação Geral"
                      description={classification.recommendedActions}
                      priority="ALTA"
                    />
                  );
                }
              })()}
            </div>
          </div>
        )}

        {/* Próximos Passos */}
        <Card className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
          <CardHeader>
            <CardTitle className="text-blue-900 dark:text-blue-100">Próximos Passos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex gap-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white font-semibold flex-shrink-0">
                  1
                </div>
                <div>
                  <p className="font-semibold text-foreground">Análise de Gap</p>
                  <p className="text-sm text-muted-foreground">
                    Identifique lacunas nas suas políticas de segurança
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white font-semibold flex-shrink-0">
                  2
                </div>
                <div>
                  <p className="font-semibold text-foreground">Gestão de Risco</p>
                  <p className="text-sm text-muted-foreground">
                    Identifique e avalie riscos específicos da sua organização
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white font-semibold flex-shrink-0">
                  3
                </div>
                <div>
                  <p className="font-semibold text-foreground">Gestão de Fornecedores</p>
                  <p className="text-sm text-muted-foreground">
                    Avalie a segurança dos seus fornecedores críticos
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white font-semibold flex-shrink-0">
                  4
                </div>
                <div>
                  <p className="font-semibold text-foreground">Relatório de Conformidade</p>
                  <p className="text-sm text-muted-foreground">
                    Gere relatórios para o CNCS e stakeholders
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Botões de Ação */}
        <div className="flex gap-3 flex-col sm:flex-row">
          <Button variant="outline" className="flex-1" size="lg">
            <Download className="mr-2 h-4 w-4" />
            Exportar Relatório
          </Button>
          <Button className="flex-1" size="lg" onClick={() => navigate("/gap-analysis")}>
            Próximo: Análise de Gap
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
