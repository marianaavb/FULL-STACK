// Sinal de Marte - lógica feita com funções, arrays, objetos e Canvas.
// Um circuito tem uma abertura para cada direção. As posições são:
// 1 = cima, 2 = direita, 4 = baixo e 8 = esquerda.

var canvas = document.getElementById('game-canvas');
if (canvas) {
  var ctx = canvas.getContext('2d');
  var tamanho = 5;
  var tabuleiro = [];
  var fase = 1;
  var acoes = 0;
  var limite = 75;
  var jogoIniciado = false;
  var celula = 0;
  var margemX = 0;
  var margemY = 0;
  var tempoAnimacao = 0;
  var receptorX = 0;
  var receptorY = 0;
  var celulaSelecionada = { x: 1, y: 0 };

  var botaoInicio = document.getElementById('start-button');
  var botaoReiniciar = document.getElementById('reset-button');
  var botaoAnterior = document.getElementById('prev-level');
  var botaoProximo = document.getElementById('next-level');

  function abrirDirecao(x, y, sentido) {
    if (sentido == 1) {
      y = y - 1;
    } else if (sentido == 2) {
      x = x + 1;
    } else if (sentido == 4) {
      y = y + 1;
    } else if (sentido == 8) {
      x = x - 1;
    }
    return { x: x, y: y };
  }

  function oposta(sentido) {
    if (sentido == 1) return 4;
    if (sentido == 2) return 8;
    if (sentido == 4) return 1;
    return 2;
  }

  function criarTabuleiro() {
    tabuleiro = [];
    var y, x;
    for (y = 0; y < tamanho; y++) {
      tabuleiro[y] = [];
      for (x = 0; x < tamanho; x++) {
        tabuleiro[y][x] = { tipo: 'fio', portas: 0, giro: 0, ligado: false };
      }
    }

    // Desenha uma rota serpentina que passa por todas as peças.
    var rota = [];
    var linha;
    var contador = 0;
    for (linha = 0; linha < tamanho; linha++) {
      if (linha % 2 == 0) {
        for (x = 0; x < tamanho; x++) {
          rota[contador] = { x: x, y: linha };
          contador++;
        }
      } else {
        for (x = tamanho - 1; x >= 0; x--) {
          rota[contador] = { x: x, y: linha };
          contador++;
        }
      }
    }

    for (contador = 0; contador < rota.length; contador++) {
      var atual = rota[contador];
      if (contador > 0) {
        var anterior = rota[contador - 1];
        if (anterior.x < atual.x) tabuleiro[atual.y][atual.x].portas += 8;
        if (anterior.x > atual.x) tabuleiro[atual.y][atual.x].portas += 2;
        if (anterior.y < atual.y) tabuleiro[atual.y][atual.x].portas += 1;
        if (anterior.y > atual.y) tabuleiro[atual.y][atual.x].portas += 4;
      }
      if (contador < rota.length - 1) {
        var seguinte = rota[contador + 1];
        if (seguinte.x < atual.x) tabuleiro[atual.y][atual.x].portas += 8;
        if (seguinte.x > atual.x) tabuleiro[atual.y][atual.x].portas += 2;
        if (seguinte.y < atual.y) tabuleiro[atual.y][atual.x].portas += 1;
        if (seguinte.y > atual.y) tabuleiro[atual.y][atual.x].portas += 4;
      }
    }

    tabuleiro[0][0].tipo = 'reator';
    receptorX = rota[rota.length - 1].x;
    receptorY = rota[rota.length - 1].y;
    tabuleiro[receptorY][receptorX].tipo = 'receptor';

    // Embaralha a direção inicial das peças. Os terminais ficam fixos.
    for (y = 0; y < tamanho; y++) {
      for (x = 0; x < tamanho; x++) {
        if (tabuleiro[y][x].tipo == 'fio') {
          tabuleiro[y][x].giro = Math.floor(Math.random() * 4);
        }
      }
    }
    limite = tamanho * tamanho * 3;
    calcularEnergia();
  }

  function portasAtuais(peca) {
    var portas = peca.portas;
    var vezes = peca.giro;
    for (var i = 0; i < vezes; i++) {
      var novaPorta = 0;
      if (portas & 1) novaPorta += 2;
      if (portas & 2) novaPorta += 4;
      if (portas & 4) novaPorta += 8;
      if (portas & 8) novaPorta += 1;
      portas = novaPorta;
    }
    return portas;
  }

  function calcularEnergia() {
    var y, x;
    for (y = 0; y < tamanho; y++) {
      for (x = 0; x < tamanho; x++) {
        tabuleiro[y][x].ligado = false;
      }
    }
    tabuleiro[0][0].ligado = true;

    // Repete a verificação até que nenhum novo circuito receba energia.
    var mudou = true;
    while (mudou) {
      mudou = false;
      for (y = 0; y < tamanho; y++) {
        for (x = 0; x < tamanho; x++) {
          if (tabuleiro[y][x].ligado) {
            var saidas = portasAtuais(tabuleiro[y][x]);
            var direcao = 1;
            for (var d = 0; d < 4; d++) {
              if (saidas & direcao) {
                var vizinho = abrirDirecao(x, y, direcao);
                if (vizinho.x >= 0 && vizinho.x < tamanho && vizinho.y >= 0 && vizinho.y < tamanho) {
                  var pecaVizinha = tabuleiro[vizinho.y][vizinho.x];
                  if ((portasAtuais(pecaVizinha) & oposta(direcao)) && !pecaVizinha.ligado) {
                    pecaVizinha.ligado = true;
                    mudou = true;
                  }
                }
              }
              direcao = direcao * 2;
            }
          }
        }
      }
    }
  }

  function atualizarInformacoes() {
    var ligado = tabuleiro[receptorY][receptorX].ligado;
    document.getElementById('moves-left').textContent = String(Math.max(0, limite - acoes)).padStart(2, '0');
    document.getElementById('receivers').textContent = ligado ? '01/01' : '00/01';
    document.getElementById('level-name').textContent = '0' + fase + ' / ' + nomeFase();
    document.getElementById('level-indicator').textContent = 'FASE 0' + fase + ' / 05';

    if (jogoIniciado && ligado) {
      mostrarMensagem('FASE CONCLUÍDA', 'Energia restaurada.', 'A rota chegou ao receptor. Você pode seguir para a próxima fase.');
      document.getElementById('start-button').innerHTML = 'Próxima missão <span>↗</span>';
      document.getElementById('game-message').textContent = 'Rota estável. Receptor alimentado.';
      document.getElementById('game-overlay').classList.remove('hidden');
      jogoIniciado = false;
    } else if (jogoIniciado && acoes >= limite) {
      mostrarMensagem('RESERVA ESGOTADA', 'Tente outra rota.', 'Você ficou sem ações. Reinicie a fase para tentar novamente.');
      document.getElementById('start-button').innerHTML = 'Tentar novamente <span>↻</span>';
      document.getElementById('game-message').textContent = 'Ações esgotadas. Reinicie a fase.';
      document.getElementById('game-overlay').classList.remove('hidden');
      jogoIniciado = false;
    } else if (jogoIniciado) {
      document.getElementById('game-message').textContent = 'Gire peças até a energia chegar ao receptor.';
    }
  }

  function mostrarMensagem(rotulo, titulo, texto) {
    var cartao = document.querySelector('.overlay-card');
    cartao.querySelector('.eyebrow').textContent = rotulo;
    cartao.querySelector('h2').textContent = titulo;
    cartao.querySelector('p').textContent = texto;
  }

  function nomeFase() {
    if (fase == 1) return 'PRIMEIRO CONTATO';
    if (fase == 2) return 'ROTA DE SERVIÇO';
    if (fase == 3) return 'CAMPO DE DETRITOS';
    if (fase == 4) return 'SINAL INTERMITENTE';
    return 'ÚLTIMA TRANSMISSÃO';
  }

  function desenharPeca(x, y) {
    var peca = tabuleiro[y][x];
    var inicioX = margemX + x * celula;
    var inicioY = margemY + y * celula;
    var centroX = inicioX + celula / 2;
    var centroY = inicioY + celula / 2;
    var portas = portasAtuais(peca);
    var cor = peca.ligado ? '#cbf36a' : '#50606b';
    var raio = celula * 0.34;

    ctx.fillStyle = (celulaSelecionada.x == x && celulaSelecionada.y == y) ? '#26332d' : '#151e27';
    ctx.fillRect(inicioX + 2, inicioY + 2, celula - 4, celula - 4);
    ctx.strokeStyle = (celulaSelecionada.x == x && celulaSelecionada.y == y) ? '#cbf36a' : '#26333e';
    ctx.lineWidth = 1;
    ctx.strokeRect(inicioX + 2, inicioY + 2, celula - 4, celula - 4);

    // Desenha as quatro saídas da peça.
    ctx.strokeStyle = cor;
    ctx.lineWidth = Math.max(3, celula * 0.07);
    ctx.lineCap = 'round';
    if (portas & 1) desenharCabo(centroX, centroY, centroX, centroY - raio);
    if (portas & 2) desenharCabo(centroX, centroY, centroX + raio, centroY);
    if (portas & 4) desenharCabo(centroX, centroY, centroX, centroY + raio);
    if (portas & 8) desenharCabo(centroX, centroY, centroX - raio, centroY);

    ctx.beginPath();
    ctx.arc(centroX, centroY, celula * 0.09, 0, Math.PI * 2);
    ctx.fillStyle = cor;
    ctx.fill();

    if (peca.tipo == 'reator' || peca.tipo == 'receptor') {
      ctx.beginPath();
      ctx.arc(centroX, centroY, celula * 0.23, 0, Math.PI * 2);
      ctx.fillStyle = peca.ligado ? '#cbf36a' : '#1c2730';
      ctx.fill();
      ctx.strokeStyle = '#cbf36a';
      ctx.stroke();
      ctx.fillStyle = '#111810';
      ctx.font = 'bold ' + Math.max(8, celula * 0.18) + 'px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(peca.tipo == 'reator' ? 'R' : '◆', centroX, centroY);
    }
  }

  function desenharCabo(x1, y1, x2, y2) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function desenhar() {
    if (!ctx || celula == 0) return;
    ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    ctx.fillStyle = '#0e151b';
    ctx.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight);

    for (var y = 0; y < tamanho; y++) {
      for (var x = 0; x < tamanho; x++) {
        desenharPeca(x, y);
      }
    }

    // Pulso simples para mostrar que a rede está ativa.
    tempoAnimacao = tempoAnimacao + 0.04;
    if (jogoIniciado) {
      ctx.fillStyle = 'rgba(203, 243, 106, ' + (0.1 + Math.abs(Math.sin(tempoAnimacao)) * 0.12) + ')';
      ctx.fillRect(margemX, margemY - 5, celula * tamanho, 2);
    }
    requestAnimationFrame(desenhar);
  }

  function ajustarCanvas() {
    var largura = canvas.clientWidth;
    var altura = canvas.clientHeight;
    var proporcao = window.devicePixelRatio || 1;
    canvas.width = largura * proporcao;
    canvas.height = altura * proporcao;
    ctx.setTransform(proporcao, 0, 0, proporcao, 0, 0);
    celula = Math.floor(Math.min((largura - 30) / tamanho, (altura - 30) / tamanho));
    margemX = (largura - celula * tamanho) / 2;
    margemY = (altura - celula * tamanho) / 2;
  }

  function girarPeca(x, y) {
    if (!jogoIniciado || x < 0 || y < 0 || x >= tamanho || y >= tamanho) return;
    if (tabuleiro[y][x].tipo == 'reator' || tabuleiro[y][x].tipo == 'receptor') return;
    tabuleiro[y][x].giro = (tabuleiro[y][x].giro + 1) % 4;
    celulaSelecionada = { x: x, y: y };
    acoes++;
    calcularEnergia();
    atualizarInformacoes();
  }

  function iniciarJogo() {
    if (tabuleiro[receptorY][receptorX].ligado) {
      fase++;
      if (fase > 5) fase = 1;
      tamanho = 4 + fase;
      criarTabuleiro();
      acoes = 0;
    }
    jogoIniciado = true;
    document.getElementById('game-overlay').classList.add('hidden');
    document.getElementById('game-message').textContent = 'Missão ativa. Planeje seus giros.';
  }

  function reiniciarJogo() {
    criarTabuleiro();
    acoes = 0;
    jogoIniciado = true;
    document.getElementById('game-overlay').classList.add('hidden');
    document.getElementById('game-message').textContent = 'Fase reiniciada. Escolha uma nova rota.';
  }

  function mudarFase(valor) {
    fase = fase + valor;
    if (fase < 1) fase = 5;
    if (fase > 5) fase = 1;
    tamanho = 4 + fase;
    criarTabuleiro();
    acoes = 0;
    jogoIniciado = false;
    document.getElementById('game-overlay').classList.remove('hidden');
    mostrarMensagem('SINAL DE MARTE · MISSÃO 0' + fase, 'Conecte a estação.', 'Gire os circuitos para criar uma rota entre o reator e o receptor.');
    document.getElementById('start-button').innerHTML = 'Iniciar missão <span>↗</span>';
    atualizarInformacoes();
  }

  botaoInicio.addEventListener('click', iniciarJogo);
  botaoReiniciar.addEventListener('click', reiniciarJogo);
  botaoAnterior.addEventListener('click', function () { mudarFase(-1); });
  botaoProximo.addEventListener('click', function () { mudarFase(1); });

  canvas.addEventListener('click', function (evento) {
    var retangulo = canvas.getBoundingClientRect();
    var x = Math.floor((evento.clientX - retangulo.left - margemX) / celula);
    var y = Math.floor((evento.clientY - retangulo.top - margemY) / celula);
    girarPeca(x, y);
  });

  window.addEventListener('keydown', function (evento) {
    if (!jogoIniciado) return;
    if (evento.key == 'ArrowLeft') celulaSelecionada.x--;
    else if (evento.key == 'ArrowRight') celulaSelecionada.x++;
    else if (evento.key == 'ArrowUp') celulaSelecionada.y--;
    else if (evento.key == 'ArrowDown') celulaSelecionada.y++;
    else if (evento.key == 'Enter' || evento.key == ' ') {
      evento.preventDefault();
      girarPeca(celulaSelecionada.x, celulaSelecionada.y);
      return;
    } else if (evento.key.toLowerCase() == 'r') {
      reiniciarJogo();
      return;
    } else {
      return;
    }
    evento.preventDefault();
    if (celulaSelecionada.x < 0) celulaSelecionada.x = 0;
    if (celulaSelecionada.y < 0) celulaSelecionada.y = 0;
    if (celulaSelecionada.x >= tamanho) celulaSelecionada.x = tamanho - 1;
    if (celulaSelecionada.y >= tamanho) celulaSelecionada.y = tamanho - 1;
  });

  window.addEventListener('resize', ajustarCanvas);
  criarTabuleiro();
  ajustarCanvas();
  atualizarInformacoes();
  desenhar();
}
