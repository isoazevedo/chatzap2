import axios from "axios";
import { toast } from "react-toastify";
import { i18n } from "../translate/i18n";

const api = axios.create({
	baseURL: process.env.REACT_APP_BACKEND_URL,
	withCredentials: true,
	timeout: 15000, // Aumentado para 15 segundos
});

// Configuração de retry
const retryConfig = {
	retries: 3,
	retryDelay: 1000, // 1 segundo inicial
	retryCondition: (error) => {
		// Retry em casos de timeout, erro de rede ou erro 5xx
		return (
			error.code === 'ECONNABORTED' ||
			error.message.includes('timeout') ||
			error.message === 'Network Error' ||
			!error.response ||
			(error.response && error.response.status >= 500)
		);
	}
};

// Função para fazer retry com backoff exponencial
const retryRequest = async (config, retryCount = 0) => {
	try {
		return await axios(config);
	} catch (error) {
		if (retryCount < retryConfig.retries && retryConfig.retryCondition(error)) {
			const delay = retryConfig.retryDelay * Math.pow(2, retryCount); // Backoff exponencial
			
			// Mostra toast apenas no primeiro retry
			if (retryCount === 0) {
				toast.info(i18n.t("Falha na conexão com o servidor, tentar novamente...") || `Tentando novamente... (${retryCount + 1}/${retryConfig.retries})`, {
					toastId: "retry-info",
					autoClose: 2000,
				});
			}
			
			await new Promise(resolve => setTimeout(resolve, delay));
			return retryRequest(config, retryCount + 1);
		}
		throw error;
	}
};

// Interceptador de requisição para adicionar retry
api.interceptors.request.use(
	(config) => {
		// Adiciona timestamp para debug
		config.metadata = { startTime: new Date() };
		return config;
	},
	(error) => {
		return Promise.reject(error);
	}
);

// Interceptador de resposta para tratar erros globalmente
api.interceptors.response.use(
	(response) => {
		// Log de sucesso para debug (opcional)
		if (response.config.metadata) {
			const duration = new Date() - response.config.metadata.startTime;
			console.log(`✅ Request successful in ${duration}ms:`, response.config.url);
		}
		return response;
	},
	async (error) => {
		// Log de erro para debug
		if (error.config?.metadata) {
			const duration = new Date() - error.config.metadata.startTime;
			console.log(`❌ Request failed after ${duration}ms:`, error.config?.url, error.message);
		}

		// Verifica se já foi processado pelo retry
		if (error.config && !error.config.__isRetryRequest) {
			try {
				error.config.__isRetryRequest = true;
				const response = await retryRequest(error.config);
				return response;
			} catch (retryError) {
				// Se o retry falhou, continua com o tratamento normal
				error = retryError;
			}
		}

		// Verifica se é erro de timeout
		if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
			toast.warning(i18n.t("errors.timeout") || "Tempo limite da requisição esgotado após várias tentativas.", {
				toastId: "timeout-error",
			});
			return Promise.reject({
				...error,
				isTimeout: true,
				message: "Timeout error after retries"
			});
		}

		// Verifica se é erro de rede (sem conexão)
		if (error.message === 'Network Error' || !error.response) {
			toast.warn(i18n.t("errors.network") || "Erro de conexão após várias tentativas. Verifique sua internet.", {
				toastId: "network-error",
			});
			return Promise.reject({
				...error,
				isNetworkError: true,
				message: "Network error after retries"
			});
		}

		// Verifica se é erro de servidor (5xx)
		if (error.response && error.response.status >= 500) {
			// Verifica se é erro específico de servidor recarregando (502, 503, 504)
			if ([502, 503, 504].includes(error.response.status)) {
				toast.warn(i18n.t("errors.serverReloading") || "Servidor temporariamente indisponível. Tentativas realizadas.", {
					toastId: "server-reloading",
				});
			} else {
				toast.warning(i18n.t("errors.server") || "Erro interno do servidor após várias tentativas.", {
					toastId: "server-error",
				});
			}
			return Promise.reject({
				...error,
				isServerError: true,
				message: "Server error after retries"
			});
		}

		// Para outros erros, deixa o tratamento padrão
		return Promise.reject(error);
	}
);

export default api;
