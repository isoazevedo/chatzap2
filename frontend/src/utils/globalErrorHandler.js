import { toast } from 'react-toastify';
import { i18n } from '../translate/i18n';

// Função para configurar handlers globais de erro
export const setupGlobalErrorHandlers = () => {
  // Handler para erros JavaScript não tratados
  window.addEventListener('error', (event) => {
    console.error('Erro global capturado:', event.error);
    
    // Evita mostrar múltiplos toasts do mesmo erro
    const errorMessage = event.error?.message || event.message || 'Erro desconhecido';
    const toastId = `global-error-${errorMessage.substring(0, 50)}`;
    
    if (!toast.isActive(toastId)) {
      toast.warn(
        i18n.t("errors.generic") || "Por favor, tente novamente!",
        {
          toastId: toastId,
          autoClose: 5000,
        }
      );
    }
    
    // Previne que o erro apareça no console do navegador (opcional)
    // event.preventDefault();
    
    return true;
  });

  // Handler para promises rejeitadas não tratadas
  window.addEventListener('unhandledrejection', (event) => {
    console.error('Promise rejeitada não tratada:', event.reason);
    
    // Evita mostrar múltiplos toasts do mesmo erro
    const errorMessage = event.reason?.message || 'Promise rejeitada';
    const toastId = `unhandled-promise-${errorMessage.substring(0, 50)}`;
    
    if (!toast.isActive(toastId)) {
      // Verifica se é um erro de rede que já foi tratado
      if (event.reason?.isTimeout || event.reason?.isNetworkError || event.reason?.isServerError) {
        console.log('Erro de rede já tratado pelos interceptadores');
        return;
      }
      
      toast.warn(
        i18n.t("errors.generic") || "Por favor, tente novamente!",
        {
          toastId: toastId,
          autoClose: 5000,
        }
      );
    }
    
    // Previne que apareça no console como "Uncaught"
    event.preventDefault();
  });

  // Handler específico para erros do React (desenvolvimento)
  if (process.env.NODE_ENV === 'development') {
    // Intercepta console.error para filtrar erros específicos do React
    const originalConsoleError = console.error;
    console.error = (...args) => {
      const message = args[0];
      
      // Filtra mensagens específicas que não queremos mostrar
      if (typeof message === 'string') {
        if (message.includes('Warning:') || 
            message.includes('React DevTools') ||
            message.includes('Download the React DevTools')) {
          return; // Não mostra esses warnings
        }
      }
      
      // Chama o console.error original para outros erros
      originalConsoleError.apply(console, args);
    };
  }
};

// Função para remover os handlers (se necessário)
export const removeGlobalErrorHandlers = () => {
  window.removeEventListener('error', handleGlobalError);
  window.removeEventListener('unhandledrejection', handleUnhandledRejection);
};

// Funções auxiliares para os handlers
const handleGlobalError = (event) => {
  console.error('Erro global:', event.error);
  return true;
};

const handleUnhandledRejection = (event) => {
  console.error('Promise rejeitada:', event.reason);
  event.preventDefault();
}; 