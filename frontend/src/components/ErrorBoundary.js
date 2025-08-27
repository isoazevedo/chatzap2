import React from 'react';
import { toast } from 'react-toastify';
import { i18n } from '../translate/i18n';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    // Atualiza o state para mostrar a UI de erro
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Log do erro para debugging
    console.error('ErrorBoundary capturou um erro:', error, errorInfo);
    
    this.setState({
      error: error,
      errorInfo: errorInfo
    });

    // Mostra toast de erro ao usuário
    toast.warning(
      i18n.t("errors.generic") || "Ocorreu um erro inesperado. A página será recarregada.",
      {
        toastId: "error-boundary",
        autoClose: 5000,
        onClose: () => {
          // Recarrega a página após o toast fechar
          window.location.reload();
        }
      }
    );
  }

  render() {
    if (this.state.hasError) {
      // UI de fallback personalizada
      return (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          padding: '20px',
          textAlign: 'center',
          backgroundColor: '#f5f5f5'
        }}>
          <h2 style={{ color: '#666', marginBottom: '20px' }}>
            {i18n.t("errors.generic") || "Algo deu errado!"}
          </h2>
          <p style={{ color: '#888', marginBottom: '30px' }}>
            A página será recarregada automaticamente em alguns segundos...
          </p>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: '10px 20px',
              backgroundColor: '#337ab7',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '16px'
            }}
          >
            Recarregar Agora
          </button>
          
          {/* Detalhes do erro para desenvolvimento */}
          {process.env.NODE_ENV === 'development' && (
            <details style={{ marginTop: '30px', textAlign: 'left', width: '100%', maxWidth: '800px' }}>
              <summary style={{ cursor: 'pointer', color: '#666' }}>
                Detalhes do erro (desenvolvimento)
              </summary>
              <pre style={{ 
                backgroundColor: '#fff', 
                padding: '15px', 
                borderRadius: '4px', 
                overflow: 'auto',
                fontSize: '12px',
                color: '#d32f2f',
                border: '1px solid #ddd',
                marginTop: '10px'
              }}>
                {this.state.error && this.state.error.toString()}
                {this.state.errorInfo.componentStack}
              </pre>
            </details>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary; 