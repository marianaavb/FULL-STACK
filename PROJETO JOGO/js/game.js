// Sinal de Marte: piloto uma nave, recolho núcleos e disparo contra drones.
// Este arquivo usa funções, variáveis, objetos, arrays, if e for.

var canvas = document.getElementById('game-canvas');
if (canvas) {
  var ctx = canvas.getContext('2d');
  var largura = 0;
  var altura = 0;
  var nave;
  var drones = [];
  var nucleos = [];
  var tiros = [];
  var teclas = {};
  var setor = 1;
  var vidas = 3;
  var coletados = 0;
  var jogoAtivo = false;
  var fimDeJogo = false;
  var tempoTiro = 0;
  var tempo = 0;

  var botaoInicio = document.getElementById('start-button');
  var botaoReiniciar = document.getElementById('reset-button');
  var botaoAnterior = document.getElementById('prev-level');
  var botaoProximo = document.getElementById('next-level');
  var painel = document.getElementById('game-overlay');

  function criarNave() {
    nave = {
      x: largura / 2,
      y: altura - 55,
      angulo: -Math.PI / 2,
      velocidadeX: 0,
      velocidadeY: 0,
      raio: 13
    };
  }

  function criarNucleos() {
    nucleos = [];
    var posicoes = [
      { x: largura * 0.2, y: altura * 0.28 },
      { x: largura * 0.78, y: altura * 0.22 },
      { x: largura * 0.5, y: altura * 0.48 },
      { x: largura * 0.25, y: altura * 0.68 }
    ];
    for (var i = 0; i < posicoes.length; i++) {
      nucleos.push({
        x: posicoes[i].x,
        y: posicoes[i].y,
        raio: 8,
        coletado: false,
        fase: i
      });
    }
  }

  function criarDrones() {
    drones = [];
    var quantidade = setor + 2;
    for (var i = 0; i < quantidade; i++) {
      var lado = i % 2 == 0 ? 0.12 : 0.88;
      var y = altura * (0.24 + (i * 0.16) % 0.52);
      drones.push({
        x: largura * lado,
        y: y,
        raio: 12,
        velocidade: 28 + setor * 5,
        vivo: true,
        fase: i
      });
    }
  }

  function iniciarJogo() {
    criarNave();
    criarNucleos();
    criarDrones();
    tiros = [];
    vidas = 3;
    coletados = 0;
    tempoTiro = 0;
    fimDeJogo = false;
    jogoAtivo = true;
    painel.classList.add('hidden');
    atualizarPainel();
  }

  function reiniciarJogo() {
    iniciarJogo();
    document.getElementById('game-message').textContent = 'Setor reiniciado. Boa sorte, piloto.';
  }

  function mudarSetor(direcao) {
    setor = setor + direcao;
    if (setor < 1) setor = 3;
    if (setor > 3) setor = 1;
    document.getElementById('level-name').textContent = nomeSetor();
    document.getElementById('level-indicator').textContent = 'SETOR 0' + setor + ' / 03';
    mostrarMensagem(
      'SINAL DE MARTE · SETOR 0' + setor,
      'Prepare a nave.',
      'Pilote, recolha os quatro núcleos e neutralize todos os drones para abrir o portal.'
    );
    botaoInicio.innerHTML = 'Iniciar setor <span>↗</span>';
    vidas = 3;
    coletados = 0;
    criarNave();
    criarNucleos();
    criarDrones();
    tiros = [];
    fimDeJogo = false;
    jogoAtivo = false;
    painel.classList.remove('hidden');
    atualizarPainel();
  }

  function nomeSetor() {
    if (setor == 1) {
      return '01 / ÓRBITA BAIXA';
    }
    if (setor == 2) {
      return '02 / CAMPO DE DETRITOS';
    }
    return '03 / ESTAÇÃO ÓRBITA FEI';
  }

  function mostrarMensagem(rotulo, titulo, texto) {
    var cartao = document.querySelector('.overlay-card');
    cartao.querySelector('.eyebrow').textContent = rotulo;
    cartao.querySelector('h2').textContent = titulo;
    cartao.querySelector('p').textContent = texto;
  }

  function atualizarPainel() {
    document.getElementById('level-name').textContent = nomeSetor();
    document.getElementById('level-indicator').textContent = 'SETOR 0' + setor + ' / 03';
    document.getElementById('moves-left').textContent = vidas + ' / 3';
    var dronesVivos = 0;
    for (var i = 0; i < drones.length; i++) {
      if (drones[i].vivo) {
        dronesVivos++;
      }
    }
    document.getElementById('receivers').textContent = coletados + '/4 · ' + dronesVivos;
  }

  function moverNave() {
    if (teclas.ArrowLeft) {
      nave.angulo = nave.angulo - 0.055;
    }
    if (teclas.ArrowRight) {
      nave.angulo = nave.angulo + 0.055;
    }

    if (teclas.ArrowUp) {
      nave.velocidadeX = nave.velocidadeX + Math.cos(nave.angulo) * 0.12;
      nave.velocidadeY = nave.velocidadeY + Math.sin(nave.angulo) * 0.12;
    }
    if (teclas.ArrowDown) {
      nave.velocidadeX = nave.velocidadeX - Math.cos(nave.angulo) * 0.07;
      nave.velocidadeY = nave.velocidadeY - Math.sin(nave.angulo) * 0.07;
    }

    nave.velocidadeX = nave.velocidadeX * 0.985;
    nave.velocidadeY = nave.velocidadeY * 0.985;
    nave.x = nave.x + nave.velocidadeX;
    nave.y = nave.y + nave.velocidadeY;

    if (nave.x < nave.raio) {
      nave.x = nave.raio;
      nave.velocidadeX = 0;
    }
    if (nave.x > largura - nave.raio) {
      nave.x = largura - nave.raio;
      nave.velocidadeX = 0;
    }
    if (nave.y < nave.raio) {
      nave.y = nave.raio;
      nave.velocidadeY = 0;
    }
    if (nave.y > altura - nave.raio) {
      nave.y = altura - nave.raio;
      nave.velocidadeY = 0;
    }
  }

  function disparar() {
    if (teclas[' '] && tempoTiro <= 0) {
      tiros.push({
        x: nave.x + Math.cos(nave.angulo) * 17,
        y: nave.y + Math.sin(nave.angulo) * 17,
        velocidadeX: Math.cos(nave.angulo) * 5,
        velocidadeY: Math.sin(nave.angulo) * 5,
        vida: 55
      });
      tempoTiro = 13;
    }
    if (tempoTiro > 0) {
      tempoTiro--;
    }
  }

  function moverTiros() {
    for (var i = tiros.length - 1; i >= 0; i--) {
      tiros[i].x = tiros[i].x + tiros[i].velocidadeX;
      tiros[i].y = tiros[i].y + tiros[i].velocidadeY;
      tiros[i].vida--;
      if (
        tiros[i].vida <= 0 ||
        tiros[i].x < 0 ||
        tiros[i].x > largura ||
        tiros[i].y < 0 ||
        tiros[i].y > altura
      ) {
        tiros.splice(i, 1);
      }
    }
  }

  function moverDrones() {
    for (var i = 0; i < drones.length; i++) {
      if (drones[i].vivo) {
        var distanciaX = nave.x - drones[i].x;
        var distanciaY = nave.y - drones[i].y;
        var distancia = Math.sqrt(distanciaX * distanciaX + distanciaY * distanciaY);
        if (distancia > 1) {
          drones[i].x = drones[i].x + distanciaX / distancia * drones[i].velocidade * 0.016;
          drones[i].y = drones[i].y + distanciaY / distancia * drones[i].velocidade * 0.016;
        }
      }
    }
  }

  function distanciaEntre(x1, y1, x2, y2) {
    var dx = x1 - x2;
    var dy = y1 - y2;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function verificarColisoes() {
    for (var i = 0; i < nucleos.length; i++) {
      if (
        !nucleos[i].coletado &&
        distanciaEntre(nave.x, nave.y, nucleos[i].x, nucleos[i].y) <
          nave.raio + nucleos[i].raio
      ) {
        nucleos[i].coletado = true;
        coletados++;
        document.getElementById('game-message').textContent = 'Núcleo recuperado. Continue a missão!';
      }
    }

    for (var t = tiros.length - 1; t >= 0; t--) {
      for (var d = 0; d < drones.length; d++) {
        if (
          drones[d].vivo &&
          distanciaEntre(tiros[t].x, tiros[t].y, drones[d].x, drones[d].y) <
            drones[d].raio
        ) {
          drones[d].vivo = false;
          tiros.splice(t, 1);
          break;
        }
      }
    }

    for (var j = 0; j < drones.length; j++) {
      if (
        drones[j].vivo &&
        distanciaEntre(nave.x, nave.y, drones[j].x, drones[j].y) <
          nave.raio + drones[j].raio
      ) {
        drones[j].vivo = false;
        vidas--;
        nave.x = largura / 2;
        nave.y = altura - 55;
        nave.velocidadeX = 0;
        nave.velocidadeY = 0;
        document.getElementById('game-message').textContent = 'Impacto! Você perdeu uma vida.';
        if (vidas <= 0) {
          terminarJogo(false);
          return;
        }
      }
    }

    var dronesRestantes = 0;
    for (var k = 0; k < drones.length; k++) {
      if (drones[k].vivo) {
        dronesRestantes++;
      }
    }
    if (coletados == 4 && dronesRestantes == 0) {
      if (distanciaEntre(nave.x, nave.y, largura / 2, 27) < 24) {
        terminarJogo(true);
      } else {
        document.getElementById('game-message').textContent = 'Portal aberto! Leve a nave até a saída no topo.';
      }
    }
  }

  function terminarJogo(vitoria) {
    jogoAtivo = false;
    fimDeJogo = true;
    if (vitoria) {
      mostrarMensagem(
        'PORTAL ABERTO · SETOR 0' + setor,
        'Missão cumprida!',
        'Você recuperou os quatro núcleos e neutralizou os drones. A Estação Órbita FEI recebeu o sinal.'
      );
      botaoInicio.innerHTML =
        setor < 3 ? 'Próximo setor <span>↗</span>' : 'Jogar novamente <span>↻</span>';
      document.getElementById('game-message').textContent = 'Você alcançou o portal. Setor concluído!';
    } else {
      mostrarMensagem(
        'SINAL PERDIDO',
        'A nave foi danificada.',
        'Você ficou sem vidas antes de abrir o portal. Reinicie o setor e tente outra estratégia.'
      );
      botaoInicio.innerHTML = 'Tentar novamente <span>↻</span>';
      document.getElementById('game-message').textContent = 'Missão encerrada. Reinicie para tentar novamente.';
    }
    painel.classList.remove('hidden');
  }

  function desenharFundo() {
    ctx.fillStyle = '#0e151b';
    ctx.fillRect(0, 0, largura, altura);
    ctx.fillStyle = '#34434c';
    for (var i = 0; i < 38; i++) {
      var x = (i * 137 + 31) % largura;
      var y = (i * 83 + 19) % altura;
      ctx.fillRect(x, y, 2, 2);
    }
    var portalAberto = coletados == 4;
    for (var d = 0; d < drones.length; d++) {
      if (drones[d].vivo) portalAberto = false;
    }
    ctx.beginPath();
    ctx.arc(largura / 2, 27, 15, 0, Math.PI * 2);
    ctx.strokeStyle = portalAberto ? '#cbf36a' : '#46535d';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = portalAberto ? '#cbf36a' : '#71808a';
    ctx.font = '9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      portalAberto ? 'SAÍDA ABERTA' : 'SAÍDA BLOQUEADA',
      largura / 2,
      55
    );
  }

  function desenharNave() {
    ctx.save();
    ctx.translate(nave.x, nave.y);
    ctx.rotate(nave.angulo + Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, -15);
    ctx.lineTo(11, 12);
    ctx.lineTo(0, 7);
    ctx.lineTo(-11, 12);
    ctx.closePath();
    ctx.fillStyle = '#cbf36a';
    ctx.fill();
    if (teclas.ArrowUp) {
      ctx.beginPath();
      ctx.moveTo(-5, 10);
      ctx.lineTo(0, 21 + Math.random() * 5);
      ctx.lineTo(5, 10);
      ctx.fillStyle = '#ff9b66';
      ctx.fill();
    }
    ctx.restore();
  }

  function desenharObjetos() {
    for (var i = 0; i < nucleos.length; i++) {
      if (!nucleos[i].coletado) {
        ctx.beginPath();
        ctx.arc(
          nucleos[i].x,
          nucleos[i].y,
          nucleos[i].raio + Math.sin(tempo + i) * 2,
          0,
          Math.PI * 2
        );
        ctx.fillStyle = '#cbf36a';
        ctx.fill();
        ctx.fillStyle = '#172014';
        ctx.fillRect(nucleos[i].x - 2, nucleos[i].y - 5, 4, 10);
        ctx.fillRect(nucleos[i].x - 5, nucleos[i].y - 2, 10, 4);
      }
    }
    for (var d = 0; d < drones.length; d++) {
      if (drones[d].vivo) {
        ctx.beginPath();
        ctx.arc(drones[d].x, drones[d].y, drones[d].raio, 0, Math.PI * 2);
        ctx.fillStyle = '#ff795e';
        ctx.fill();
        ctx.fillStyle = '#321b1c';
        ctx.fillRect(drones[d].x - 5, drones[d].y - 2, 10, 4);
      }
    }
    ctx.fillStyle = '#e9f6a9';
    for (var t = 0; t < tiros.length; t++) {
      ctx.beginPath();
      ctx.arc(tiros[t].x, tiros[t].y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function atualizar() {
    if (jogoAtivo) {
      moverNave();
      disparar();
      moverTiros();
      moverDrones();
      verificarColisoes();
      atualizarPainel();
      tempo = tempo + 0.06;
    }
  }

  function desenhar() {
    if (!ctx) return;
    desenharFundo();
    desenharObjetos();
    if (nave) desenharNave();
    atualizar();
    requestAnimationFrame(desenhar);
  }

  function ajustarCanvas() {
    largura = canvas.clientWidth;
    altura = canvas.clientHeight;
    var escala = window.devicePixelRatio || 1;
    canvas.width = largura * escala;
    canvas.height = altura * escala;
    ctx.setTransform(escala, 0, 0, escala, 0, 0);
    if (!jogoAtivo && !fimDeJogo) iniciarJogoEmEspera();
  }

  function iniciarJogoEmEspera() {
    criarNave();
    criarNucleos();
    criarDrones();
  }

  botaoInicio.addEventListener('click', function () {
    if (fimDeJogo && setor < 3 && coletados == 4 && vidas > 0) {
      setor++;
    }
    fimDeJogo = false;
    document.getElementById('level-name').textContent = nomeSetor();
    iniciarJogo();
  });
  botaoReiniciar.addEventListener('click', reiniciarJogo);
  botaoAnterior.addEventListener('click', function () {
    mudarSetor(-1);
  });
  botaoProximo.addEventListener('click', function () {
    mudarSetor(1);
  });

  window.addEventListener('keydown', function (evento) {
    var tecla = evento.key.length == 1 ? evento.key.toLowerCase() : evento.key;
    teclas[tecla] = true;
    if (tecla == 'r') {
      reiniciarJogo();
      return;
    }
    if (tecla.indexOf('Arrow') == 0 || tecla == ' ') evento.preventDefault();
  });
  window.addEventListener('keyup', function (evento) {
    var tecla = evento.key.length == 1 ? evento.key.toLowerCase() : evento.key;
    teclas[tecla] = false;
  });
  window.addEventListener('blur', function () {
    teclas = {};
  });
  window.addEventListener('resize', ajustarCanvas);

  document.getElementById('level-name').textContent = nomeSetor();
  document.getElementById('level-indicator').textContent = 'SETOR 01 / 03';
  ajustarCanvas();
  atualizarPainel();
  desenhar();
}
