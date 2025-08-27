let tempoAtivo = 0;

// Função para iniciar o contador
function iniciarContador() {
  setInterval(() => {
    tempoAtivo++;
    postMessage(tempoAtivo);
  }, 1000); // Atualiza a cada segundo
}

iniciarContador();