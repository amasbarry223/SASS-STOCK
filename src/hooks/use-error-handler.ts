"use client"

import { useToast } from "@/hooks/use-toast"

/**
 * Hook personnalisé pour la gestion centralisée des erreurs
 * Fournit des fonctions utilitaires pour gérer les erreurs de manière cohérente
 * 
 * @returns {Object} Objet contenant:
 *   - handleResponseError: Fonction pour gérer les erreurs de réponse HTTP
 *   - handleError: Fonction pour gérer les erreurs génériques
 *   - showSuccess: Fonction pour afficher un message de succès
 * 
 * @example
 * ```tsx
 * const { handleResponseError, handleError, showSuccess } = useErrorHandler()
 * 
 * try {
 *   const response = await fetch('/api/data')
 *   if (!response.ok) {
 *     await handleResponseError(response, "Erreur lors de la récupération")
 *   }
 * } catch (error) {
 *   handleError(error, "Une erreur est survenue")
 * }
 * ```
 */
export function useErrorHandler() {
  const { toast } = useToast()

  /**
   * Gère une erreur de réponse HTTP
   * 
   * @param {Response} response - La réponse HTTP
   * @param {string} [defaultMessage="Une erreur est survenue"] - Message d'erreur par défaut
   * @returns {Promise<string>} Le message d'erreur extrait
   */
  const handleResponseError = async (
    response: Response,
    defaultMessage: string = "Une erreur est survenue"
  ): Promise<string> => {
    const contentType = response.headers.get("content-type")
    let errorMessage = defaultMessage

    if (contentType && contentType.includes("application/json")) {
      try {
        const error = await response.json()
        errorMessage = error.error || errorMessage
      } catch {
        // Ignore JSON parsing errors
      }
    }

    toast({
      title: "Erreur",
      description: errorMessage,
      variant: "destructive",
    })

    return errorMessage
  }

  /**
   * Gère une erreur générique
   * 
   * @param {unknown} error - L'erreur à gérer
   * @param {string} [defaultMessage="Une erreur est survenue"] - Message d'erreur par défaut
   * @returns {void}
   */
  const handleError = (
    error: unknown,
    defaultMessage: string = "Une erreur est survenue"
  ): void => {
    const errorMessage = error instanceof Error ? error.message : defaultMessage
    console.error("Error:", error)
    
    toast({
      title: "Erreur",
      description: errorMessage,
      variant: "destructive",
    })
  }

  /**
   * Affiche un message de succès
   * 
   * @param {string} message - Message de succès
   * @returns {void}
   */
  const showSuccess = (message: string): void => {
    toast({
      title: "Succès",
      description: message,
    })
  }

  return {
    handleResponseError,
    handleError,
    showSuccess,
  }
}

