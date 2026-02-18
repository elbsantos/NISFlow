import { useState, useCallback, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export interface OnboardingState {
  organizationId: number | null;
  currentStep: number;
  totalSteps: number;
  responses: Record<string, string>;
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
}

export function useOnboarding(organizationId: number | null) {
  const [state, setState] = useState<OnboardingState>({
    organizationId,
    currentStep: 1,
    totalSteps: 7,
    responses: {},
    isLoading: false,
    isSubmitting: false,
    error: null,
  });

  const questionsQuery = trpc.onboarding.getQuestions.useQuery({
    stepNumber: state.currentStep,
  });

  const saveResponseMutation = trpc.onboarding.saveResponse.useMutation({
    onSuccess: () => {
      toast.success("Resposta salva com sucesso");
    },
    onError: (error) => {
      toast.error(`Erro ao salvar resposta: ${error.message}`);
      setState((prev) => ({
        ...prev,
        error: error.message,
      }));
    },
  });

  const classifyMutation = trpc.onboarding.classifyOrganization.useMutation({
    onSuccess: () => {
      toast.success("Classificação concluída com sucesso");
      setState((prev) => ({
        ...prev,
        isSubmitting: false,
        currentStep: prev.totalSteps + 1,
      }));
    },
    onError: (error) => {
      toast.error(`Erro na classificação: ${error.message}`);
      setState((prev) => ({
        ...prev,
        isSubmitting: false,
        error: error.message,
      }));
    },
  });

  const nextStep = useCallback(() => {
    setState((prev) => ({
      ...prev,
      currentStep: Math.min(prev.currentStep + 1, prev.totalSteps),
    }));
  }, []);

  const previousStep = useCallback(() => {
    setState((prev) => ({
      ...prev,
      currentStep: Math.max(prev.currentStep - 1, 1),
    }));
  }, []);

  const saveResponse = useCallback(
    async (questionId: string, question: string, response: string, responseType: string) => {
      if (!organizationId) {
        toast.error("Organização não encontrada");
        return;
      }

      setState((prev) => ({
        ...prev,
        responses: {
          ...prev.responses,
          [questionId]: response,
        },
      }));

      await saveResponseMutation.mutateAsync({
        organizationId,
        questionId,
        question,
        response,
        responseType: responseType as "TEXT" | "MULTIPLE_CHOICE" | "YES_NO" | "RATING",
      });
    },
    [organizationId, saveResponseMutation]
  );

  const submitForClassification = useCallback(async () => {
    if (!organizationId) {
      toast.error("Organização não encontrada");
      return;
    }

    setState((prev) => ({
      ...prev,
      isSubmitting: true,
    }));

    await classifyMutation.mutateAsync({
      organizationId,
    });
  }, [organizationId, classifyMutation]);

  const reset = useCallback(() => {
    setState({
      organizationId,
      currentStep: 1,
      totalSteps: 7,
      responses: {},
      isLoading: false,
      isSubmitting: false,
      error: null,
    });
  }, [organizationId]);

  return {
    ...state,
    questions: questionsQuery.data || [],
    questionsLoading: questionsQuery.isLoading,
    nextStep,
    previousStep,
    saveResponse,
    submitForClassification,
    reset,
  };
}
