import React, { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useOnboarding } from "@/hooks/useOnboarding";
import { OnboardingCard } from "@/components/OnboardingCard";
import { OnboardingProgress } from "@/components/OnboardingProgress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Loader2, ArrowRight, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

export default function OnboardingPage() {
  const { user } = useAuth();
  const [organizationId, setOrganizationId] = useState<number | null>(null);
  const [organizationName, setOrganizationName] = useState("");
  const [sector, setSector] = useState("");

  // Usar organização do utilizador autenticado
  const createOrgMutation = trpc.organization.createOrganization.useMutation({
    onSuccess: (data: any) => {
      setOrganizationId(data.id);
      toast.success("Organização criada com sucesso");
    },
    onError: (error: any) => {
      toast.error(`Erro ao criar organização: ${error.message}`);
    },
  });

  const onboarding = useOnboarding(organizationId);

  const handleCreateOrganization = async () => {
    if (!organizationName.trim()) {
      toast.error("Por favor, insira o nome da organização");
      return;
    }

    if (!sector.trim()) {
      toast.error("Por favor, selecione um setor");
      return;
    }

    try {
      const result = await createOrgMutation.mutateAsync({
        name: organizationName,
        sector: sector as "ENERGIA" | "TRANSPORTE" | "AGUA" | "SAUDE" | "DIGITAL" | "FINANCEIRO" | "OUTRO",
      });
      if (result && result.organizationId) {
        setOrganizationId(result.organizationId);
      }
    } catch (err) {
      console.error("Erro ao criar organização:", err);
    }
  };

  const handleNextStep = () => {
    if (onboarding.currentStep < onboarding.totalSteps) {
      onboarding.nextStep();
    } else {
      onboarding.submitForClassification();
    }
  };

  const steps = [
    "Bem-vindo",
    "Informações Básicas",
    "Infraestrutura",
    "Segurança",
    "Conformidade",
    "Documentos",
    "Revisão",
  ];

  // Passo 1: Bem-vindo
  if (onboarding.currentStep === 1 && !organizationId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 p-4">
        <div className="max-w-2xl mx-auto py-12">
          <OnboardingCard
            title="Bem-vindo à NIS2.PT"
            description="Guia Inteligente de Cibersegurança para Conformidade com DL 125/2025"
            step={1}
            totalSteps={7}
          >
            <div className="space-y-6">
              <p className="text-base text-muted-foreground leading-relaxed">
                Este assistente inteligente irá ajudá-lo a classificar a sua organização e identificar
                os requisitos específicos de conformidade com o Decreto-Lei n.º 125/2025.
              </p>

              <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <p className="text-sm text-blue-900 dark:text-blue-100">
                  <strong>O que vai acontecer:</strong> Vamos fazer algumas perguntas sobre a sua organização,
                  analisar os seus documentos e gerar um plano de conformidade personalizado.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="orgName" className="text-base font-semibold">
                    Nome da Organização
                  </Label>
                  <Input
                    id="orgName"
                    placeholder="Ex: Empresa XYZ, Lda."
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label className="text-base font-semibold mb-3 block">
                    Setor de Atividade
                  </Label>
                  <RadioGroup value={sector} onValueChange={setSector}>
                    {[
                      { value: "ENERGIA", label: "Energia" },
                      { value: "TRANSPORTE", label: "Transporte" },
                      { value: "AGUA", label: "Água" },
                      { value: "SAUDE", label: "Saúde" },
                      { value: "DIGITAL", label: "Serviços Digitais" },
                      { value: "FINANCEIRO", label: "Financeiro" },
                      { value: "OUTRO", label: "Outro" },
                    ].map((option) => (
                      <div key={option.value} className="flex items-center space-x-2 mb-2">
                        <RadioGroupItem value={option.value} id={option.value} />
                        <Label htmlFor={option.value} className="font-normal cursor-pointer">
                          {option.label}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>
              </div>

              <Button
                onClick={handleCreateOrganization}
                disabled={createOrgMutation.isPending || !organizationName || !sector}
                className="w-full"
                size="lg"
              >
                {createOrgMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Criando...
                  </>
                ) : (
                  <>
                    Começar
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </OnboardingCard>
        </div>
      </div>
    );
  }

  // Passos 2-7: Questões dinâmicas
  if (organizationId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 p-4">
        <div className="max-w-2xl mx-auto py-8">
          <div className="mb-8">
            <OnboardingProgress
              currentStep={onboarding.currentStep}
              totalSteps={onboarding.totalSteps}
              steps={steps}
            />
          </div>

          {onboarding.questionsLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : onboarding.questions.length > 0 ? (
            <OnboardingCard
              title={onboarding.questions[0]?.question || "Pergunta"}
              description={onboarding.questions[0]?.description || undefined}
              step={onboarding.currentStep}
              totalSteps={onboarding.totalSteps}
            >
              <div className="space-y-6">
                {onboarding.questions.map((q, index) => {
                  const responseType = q.questionType || "TEXT";
                  const options = typeof q.options === "string" ? [] : (q.options || []);
                  
                  return (
                  <div key={q.id} className="space-y-3">
                    {responseType === "TEXT" && (
                      <Textarea
                        placeholder="Digite sua resposta..."
                        value={onboarding.responses[q.id] || ""}
                        onChange={(e) =>
                          onboarding.saveResponse(
                            String(q.id),
                            q.question,
                            e.target.value,
                            responseType
                          )
                        }
                        className="min-h-24"
                      />
                    )}

                    {responseType === "YES_NO" && (
                      <RadioGroup
                        value={onboarding.responses[q.id] || ""}
                        onValueChange={(value) =>
                          onboarding.saveResponse(
                            String(q.id),
                            q.question,
                            value,
                            responseType
                          )
                        }
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="SIM" id={`${q.id}-sim`} />
                          <Label htmlFor={`${q.id}-sim`} className="font-normal cursor-pointer">
                            Sim
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="NÃO" id={`${q.id}-nao`} />
                          <Label htmlFor={`${q.id}-nao`} className="font-normal cursor-pointer">
                            Não
                          </Label>
                        </div>
                      </RadioGroup>
                    )}

                    {responseType === "MULTIPLE_CHOICE" && (
                      <RadioGroup
                        value={onboarding.responses[q.id] || ""}
                        onValueChange={(value) =>
                          onboarding.saveResponse(
                            String(q.id),
                            q.question,
                            value,
                            responseType
                          )
                        }
                      >
                        {options.map((option: string) => (
                          <div key={option} className="flex items-center space-x-2">
                            <RadioGroupItem value={option} id={`${q.id}-${option}`} />
                            <Label
                              htmlFor={`${q.id}-${option}`}
                              className="font-normal cursor-pointer"
                            >
                              {option}
                            </Label>
                          </div>
                        ))}
                      </RadioGroup>
                    )}
                  </div>
                );
                })}

                <div className="flex gap-3 pt-6">
                  <Button
                    variant="outline"
                    onClick={onboarding.previousStep}
                    disabled={onboarding.currentStep === 1}
                    className="flex-1"
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Anterior
                  </Button>
                  <Button
                    onClick={handleNextStep}
                    disabled={onboarding.isSubmitting}
                    className="flex-1"
                  >
                    {onboarding.isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processando...
                      </>
                    ) : onboarding.currentStep === onboarding.totalSteps ? (
                      <>
                        Finalizar
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    ) : (
                      <>
                        Próximo
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </OnboardingCard>
          ) : (
            <OnboardingCard
              title="Sem questões disponíveis"
              description="Não há questões para este passo no momento"
              variant="warning"
            >
              <div className="flex gap-3">
                <Button variant="outline" onClick={onboarding.previousStep}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Voltar
                </Button>
              </div>
            </OnboardingCard>
          )}
        </div>
      </div>
    );
  }

  return null;
}
