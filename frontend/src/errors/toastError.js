import { toast } from "react-toastify";
import { i18n } from "../translate/i18n";

const toastError = err => {
	// Se o erro já foi tratado pelos interceptadores, não mostra novamente
	if (err?.isTimeout || err?.isNetworkError || err?.isServerError) {
		console.error('Erro já tratado pelo interceptador:', err);
		return;
	}

	// Função auxiliar para extrair mensagem de erro de forma segura
	const getErrorMessage = (error) => {
		// Se é uma string, retorna diretamente
		if (typeof error === 'string') {
			return error;
		}

		// Se é um objeto de erro do axios
		if (error?.response?.data?.error) {
			return error.response.data.error;
		}

		// Se é um objeto de erro padrão
		if (error?.message) {
			return error.message;
		}

		// Se é um objeto genérico, tenta stringify
		if (typeof error === 'object' && error !== null) {
			try {
				// Tenta extrair propriedades úteis do objeto
				const errorProps = {
					message: error.message,
					status: error.status || error.statusCode,
					code: error.code,
					name: error.name
				};
				
				// Remove propriedades undefined
				const cleanProps = Object.fromEntries(
					Object.entries(errorProps).filter(([_, value]) => value !== undefined)
				);
				
				if (Object.keys(cleanProps).length > 0) {
					return JSON.stringify(cleanProps, null, 2);
				}
			} catch (e) {
				console.error('Erro ao processar objeto de erro:', e);
			}
		}

		// Fallback
		return 'Erro desconhecido';
	};

	const errorMsg = getErrorMessage(err);
	console.error('toastError - Erro processado:', errorMsg, 'Erro original:', err);
	
	if (errorMsg && errorMsg !== 'Erro desconhecido') {
		// Verifica se existe tradução para o erro
		if (i18n.exists(`backendErrors.${errorMsg}`)) {
			toast.warning(i18n.t(`backendErrors.${errorMsg}`), {
				toastId: errorMsg,
			});
		} else {
			// Limita o tamanho da mensagem para evitar toasts muito grandes
			const displayMessage = errorMsg.length > 200 
				? errorMsg.substring(0, 200) + '...' 
				: errorMsg;
				
			toast.warning(displayMessage, {
				toastId: errorMsg.substring(0, 100), // ID mais curto
			});
		}
	} else {
		console.error('Erro sem tradução >>> ', err);
		// Fallback para erros não tratados
		toast.warn(i18n.t("errors.generic") || "Por favor, tente novamente!", {
			toastId: "generic-error",
		});
	}
};

// Função auxiliar para mostrar toast warning de servidor recarregando
export const showServerReloadingWarning = () => {
	toast.warn(i18n.t("errors.serverReloading") || "Recarregando servidor por favor, tente novamente", {
		toastId: "server-reloading",
		autoClose: 5000, // Fecha automaticamente em 5 segundos
	});
};

// Função auxiliar para debug de erros (apenas em desenvolvimento)
export const debugError = (error, context = '') => {
	if (process.env.NODE_ENV === 'development') {
		console.group(`🐛 Debug Error${context ? ` - ${context}` : ''}`);
		console.error('Erro:', error);
		console.error('Tipo:', typeof error);
		console.error('Constructor:', error?.constructor?.name);
		if (error?.stack) {
			console.error('Stack:', error.stack);
		}
		console.groupEnd();
	}
};

export default toastError;
