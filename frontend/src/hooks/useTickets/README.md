# useTickets Hook

Hook personalizado para buscar e gerenciar tickets com tratamento robusto de erros, retry automático e cancelamento de requisições.

## Funcionalidades

- ✅ **Tratamento de erro robusto** com `toastError` integrado
- ✅ **Retry automático** com delays progressivos (1s, 3s, 5s)
- ✅ **Cancelamento de requisições** para evitar race conditions
- ✅ **Debounce** de 500ms para evitar requisições desnecessárias
- ✅ **Estados de erro** detalhados para feedback ao usuário
- ✅ **Cleanup automático** quando o componente é desmontado
- ✅ **Proteção contra memory leaks**

## Uso Básico

```javascript
import useTickets from "../../hooks/useTickets";

const MyComponent = () => {
  const { 
    tickets, 
    hasMore, 
    loading, 
    count,
    error,
    retryCount,
    retry,
    isRetrying 
  } = useTickets({
    pageNumber: 1,
    status: "open",
    queueIds: JSON.stringify([1, 2, 3])
  });

  return (
    <div>
      {error && !loading && (
        <div>
          <p>Erro ao carregar tickets</p>
          <button onClick={retry}>Tentar Novamente</button>
        </div>
      )}
      
      {isRetrying && (
        <p>Tentando reconectar... (tentativa {retryCount}/3)</p>
      )}
      
      {loading && <p>Carregando...</p>}
      
      {tickets.map(ticket => (
        <div key={ticket.id}>{ticket.name}</div>
      ))}
    </div>
  );
};
```

## Parâmetros

| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| `searchParam` | string | Termo de busca |
| `pageNumber` | number | Número da página |
| `tags` | string | Tags em formato JSON |
| `tab` | string | Aba ativa |
| `status` | string | Status dos tickets |
| `date` | string | Data de filtro |
| `updatedAt` | string | Data de atualização |
| `showAll` | boolean | Mostrar todos os tickets |
| `queueIds` | string | IDs das filas em JSON |
| `withUnreadMessages` | string | Filtrar tickets com mensagens não lidas |
| `searchContactId` | number | ID do contato para busca |
| `searchUserId` | number | ID do usuário para busca |
| `queueId` | number | ID da fila específica |
| `searchInitialDate` | string | Data inicial da busca |
| `searchFinalDate` | string | Data final da busca |
| `selectedUserIds` | string | IDs dos usuários selecionados em JSON |

## Retorno

| Propriedade | Tipo | Descrição |
|-------------|------|-----------|
| `tickets` | Array | Lista de tickets |
| `loading` | boolean | Estado de carregamento |
| `hasMore` | boolean | Se há mais tickets para carregar |
| `count` | number | Total de tickets |
| `error` | Error | Objeto de erro (se houver) |
| `retryCount` | number | Número da tentativa atual (0-3) |
| `retry` | function | Função para tentar novamente manualmente |
| `isRetrying` | boolean | Se está tentando novamente |

## Configurações de Retry

- **Máximo de tentativas**: 3
- **Delays progressivos**: 1s, 3s, 5s
- **Debounce**: 500ms

## Tratamento de Erros

1. **Erros já tratados** pelos interceptadores são ignorados
2. **Requisições canceladas** não são tratadas como erro
3. **Retry automático** com delays progressivos
4. **Toast de erro** apenas após esgotar todas as tentativas
5. **Estados padrão** em caso de erro final

## Exemplo Avançado

```javascript
const AdvancedTicketsList = () => {
  const { 
    tickets, 
    loading, 
    error, 
    retry, 
    isRetrying, 
    retryCount 
  } = useTickets({
    status: "open",
    queueIds: JSON.stringify([1, 2, 3]),
    selectedUserIds: JSON.stringify([10, 20])
  });

  // Componente de erro personalizado
  const ErrorComponent = () => (
    <div style={{ 
      padding: '20px', 
      textAlign: 'center', 
      backgroundColor: '#fafafa' 
    }}>
      <h3>Erro ao carregar tickets</h3>
      <p>Não foi possível carregar os tickets. Verifique sua conexão.</p>
      <button 
        onClick={retry} 
        disabled={isRetrying}
        style={{ 
          padding: '10px 20px', 
          backgroundColor: '#337ab7', 
          color: 'white', 
          border: 'none', 
          borderRadius: '4px' 
        }}
      >
        {isRetrying ? 'Tentando...' : 'Tentar Novamente'}
      </button>
    </div>
  );

  // Componente de retry
  const RetryComponent = () => (
    <div style={{ 
      padding: '10px', 
      backgroundColor: '#fff3e0', 
      textAlign: 'center',
      fontSize: '14px',
      color: '#f57c00'
    }}>
      Tentando reconectar... (tentativa {retryCount}/3)
    </div>
  );

  return (
    <div>
      {isRetrying && <RetryComponent />}
      
      {error && !loading && !isRetrying ? (
        <ErrorComponent />
      ) : (
        <>
          {loading && <div>Carregando tickets...</div>}
          
          {tickets.length === 0 && !loading ? (
            <div>Nenhum ticket encontrado</div>
          ) : (
            <div>
              {tickets.map(ticket => (
                <div key={ticket.id}>
                  <h4>{ticket.contact?.name}</h4>
                  <p>Status: {ticket.status}</p>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};
```

## Boas Práticas

1. **Sempre verificar `error`** antes de renderizar conteúdo
2. **Usar `isRetrying`** para mostrar feedback de reconexão
3. **Implementar botão de retry** para casos de erro
4. **Não duplicar toasts** - o hook já usa `toastError`
5. **Usar `loading`** para mostrar skeletons ou spinners 