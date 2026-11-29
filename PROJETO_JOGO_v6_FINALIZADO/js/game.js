// SINAL DE MARTE — lógica do jogo
// Aulas 05 e 06: variáveis, funções e interação com HTML.
// Aulas 07 e 08: desenhos, objetos, eventos e animação no Canvas.
// Recursos complementares: veja as referências na página inicial.

const canvas = document.getElementById('tela-jogo');
const ctx = canvas.getContext('2d');
let largura = 0;
let altura = 0;
let nave;
let drones = [];
let nucleos = [];
let tiros = [];
let teclas = {};
let setor = 1;
let vidas = 3;
let coletados = 0;
// Estados possíveis: espera, jogando, vitoria e derrota.
let estadoJogo = 'espera';
let intervaloTiro = 0;
let tempoAnimacao = 0;

const botaoInicio = document.getElementById('botao-inicio');
const botaoReiniciar = document.getElementById('botao-reiniciar');
const botaoAnterior = document.getElementById('setor-anterior');
const botaoProximo = document.getElementById('setor-proximo');
const painel = document.getElementById('painel-jogo');
const mensagemJogo = document.getElementById('mensagem-jogo');
const nomeSetorHTML = document.getElementById('nome-setor');
const indicadorSetor = document.getElementById('indicador-setor');
const vidasHTML = document.getElementById('vidas-restantes');
const objetivosHTML = document.getElementById('objetivos-restantes');
const rotuloPainel = document.getElementById('rotulo-painel');
const tituloPainel = document.getElementById('titulo-painel');
const textoPainel = document.getElementById('texto-painel');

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
  let posicoes = [
    { x: largura * 0.2, y: altura * 0.28 },
    { x: largura * 0.78, y: altura * 0.22 },
    { x: largura * 0.5, y: altura * 0.48 },
    { x: largura * 0.25, y: altura * 0.68 }
  ];
  for (let i = 0; i < posicoes.length; i++) {
    nucleos.push({
      x: posicoes[i].x,
      y: posicoes[i].y,
      raio: 8,
      coletado: false
    });
  }
}

function criarDrones() {
  drones = [];
  let quantidade = setor + 2;
  for (let i = 0; i < quantidade; i++) {
    let lado = 0.88;
    if (i % 2 == 0) {
      lado = 0.12;
    }
    let y = altura * (0.24 + (i * 0.16) % 0.52);
    drones.push({
      x: largura * lado,
      y: y,
      raio: 12,
      velocidade: (28 + setor * 5) * 0.016,
      vivo: true
    });
  }
}

// Prepara todos os dados de um setor, sem duplicar a inicialização.
function prepararSetor() {
  criarNave();
  criarNucleos();
  criarDrones();
  tiros = [];
  vidas = 3;
  coletados = 0;
  intervaloTiro = 0;
  tempoAnimacao = 0;
  atualizarPainel();
}

function iniciarJogo() {
  prepararSetor();
  estadoJogo = 'jogando';
  painel.classList.add('oculto');
  mensagemJogo.textContent = 'Missão iniciada. Recupere os núcleos e neutralize os drones!';
}

function reiniciarJogo() {
  iniciarJogo();
  mensagemJogo.textContent = 'Setor reiniciado. Boa sorte, piloto.';
}

function mudarSetor(direcao) {
  setor = setor + direcao;
  if (setor < 1) {
    setor = 3;
  }
  if (setor > 3) {
    setor = 1;
  }
  estadoJogo = 'espera';
  prepararSetor();
  mostrarMensagem(
    'SINAL DE MARTE · SETOR 0' + setor,
    'Prepare a nave.',
    'Pilote, recolha os quatro núcleos e neutralize todos os drones para abrir o portal.'
  );
  botaoInicio.innerHTML = 'Iniciar setor <span>↗</span>';
  mensagemJogo.textContent = 'Aguardando início da missão.';
  painel.classList.remove('oculto');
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
  rotuloPainel.textContent = rotulo;
  tituloPainel.textContent = titulo;
  textoPainel.textContent = texto;
}

// Retorna a quantidade de drones que ainda estão vivos.
function contarDrones() {
  let quantidade = 0;
  for (let i = 0; i < drones.length; i++) {
    if (drones[i].vivo) {
      quantidade++;
    }
  }
  return quantidade;
}

function portalAberto() {
  return coletados == nucleos.length && contarDrones() == 0;
}

function atualizarPainel() {
  nomeSetorHTML.textContent = nomeSetor();
  indicadorSetor.textContent = 'SETOR 0' + setor + ' / 03';
  vidasHTML.textContent = vidas + ' / 3';
  objetivosHTML.textContent = coletados + '/' + nucleos.length + ' · ' + contarDrones();
}

// Pilotagem: seno e cosseno transformam o ângulo em direção X e Y.
function moverNave() {
  if (teclas.ArrowLeft) {
    nave.angulo = nave.angulo - 0.055;
  }
  if (teclas.ArrowRight) {
    nave.angulo = nave.angulo + 0.055;
  }

  let direcaoX = Math.cos(nave.angulo);
  let direcaoY = Math.sin(nave.angulo);
  if (teclas.ArrowUp) {
    nave.velocidadeX = nave.velocidadeX + direcaoX * 0.12;
    nave.velocidadeY = nave.velocidadeY + direcaoY * 0.12;
  }
  if (teclas.ArrowDown) {
    nave.velocidadeX = nave.velocidadeX - direcaoX * 0.07;
    nave.velocidadeY = nave.velocidadeY - direcaoY * 0.07;
  }

  // Reduz a velocidade aos poucos, simulando inércia.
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
  if (teclas[' '] && intervaloTiro <= 0) {
    let direcaoX = Math.cos(nave.angulo);
    let direcaoY = Math.sin(nave.angulo);
    tiros.push({
      x: nave.x + direcaoX * 17,
      y: nave.y + direcaoY * 17,
      velocidadeX: direcaoX * 5,
      velocidadeY: direcaoY * 5,
      quadrosRestantes: 55
    });
    intervaloTiro = 13;
  }
  if (intervaloTiro > 0) {
    intervaloTiro--;
  }
}

// Percorre os tiros de trás para frente, pois splice remove itens do array.
function moverTiros() {
  for (let i = tiros.length - 1; i >= 0; i--) {
    let tiro = tiros[i];
    tiro.x = tiro.x + tiro.velocidadeX;
    tiro.y = tiro.y + tiro.velocidadeY;
    tiro.quadrosRestantes--;
    if (tiro.quadrosRestantes <= 0 || tiro.x < 0 || tiro.x > largura ||
        tiro.y < 0 || tiro.y > altura) {
      tiros.splice(i, 1);
    }
  }
}

// A divisão pela distância mantém a mesma velocidade em qualquer direção.
function moverDrones() {
  for (let i = 0; i < drones.length; i++) {
    let drone = drones[i];
    if (drone.vivo) {
      let distanciaX = nave.x - drone.x;
      let distanciaY = nave.y - drone.y;
      let distancia = distanciaEntre(nave, drone);
      if (distancia > 1) {
        drone.x = drone.x + distanciaX / distancia * drone.velocidade;
        drone.y = drone.y + distanciaY / distancia * drone.velocidade;
      }
    }
  }
}

// Teorema de Pitágoras: distância entre os centros de dois objetos.
function distanciaEntre(objeto1, objeto2) {
  let dx = objeto1.x - objeto2.x;
  let dy = objeto1.y - objeto2.y;
  return Math.sqrt(dx * dx + dy * dy);
}

function verificarNucleos() {
  for (let i = 0; i < nucleos.length; i++) {
    let nucleo = nucleos[i];
    if (!nucleo.coletado && distanciaEntre(nave, nucleo) < nave.raio + nucleo.raio) {
      nucleo.coletado = true;
      coletados++;
      mensagemJogo.textContent = 'Núcleo recuperado. Continue a missão!';
    }
  }
}

function verificarTiros() {
  for (let i = tiros.length - 1; i >= 0; i--) {
    for (let j = 0; j < drones.length; j++) {
      let drone = drones[j];
      if (drone.vivo && distanciaEntre(tiros[i], drone) < drone.raio) {
        drone.vivo = false;
        tiros.splice(i, 1);
        break; // Um tiro atinge apenas um drone.
      }
    }
  }
}

function verificarImpactos() {
  for (let i = 0; i < drones.length; i++) {
    let drone = drones[i];
    if (drone.vivo && distanciaEntre(nave, drone) < nave.raio + drone.raio) {
      drone.vivo = false;
      vidas--;
      nave.x = largura / 2;
      nave.y = altura - 55;
      nave.velocidadeX = 0;
      nave.velocidadeY = 0;
      mensagemJogo.textContent = 'Impacto! Você perdeu uma vida.';
      if (vidas <= 0) {
        terminarJogo(false);
        return;
      }
    }
  }
}

function verificarColisoes() {
  verificarNucleos();
  verificarTiros();
  verificarImpactos();

  if (estadoJogo == 'jogando' && portalAberto()) {
    let portal = { x: largura / 2, y: 27 };
    if (distanciaEntre(nave, portal) < 24) {
      terminarJogo(true);
    } else {
      mensagemJogo.textContent = 'Portal aberto! Leve a nave até a saída no topo.';
    }
  }
}


function terminarJogo(vitoria) {
  if (vitoria) {
    estadoJogo = 'vitoria';

    if (setor < 3) {
      mostrarMensagem(
        'PORTAL ABERTO · SETOR 0' + setor,
        'Setor concluído!',
        'Você recuperou os quatro núcleos e neutralizou os drones. Prepare-se para o próximo setor.'
      );

      botaoInicio.innerHTML = 'Próximo setor <span>↗</span>';
      mensagemJogo.textContent = 'Você alcançou o portal. Setor concluído!';

    } else {
      mostrarMensagem(
        'TODOS OS SETORES CONCLUÍDOS',
        'Missão final concluída!',
        'Você recuperou todos os núcleos de energia, neutralizou as ameaças e restabeleceu a comunicação com a Estação Órbita FEI. Sua missão foi um sucesso!'
      );

      botaoInicio.innerHTML = 'Jogar novamente <span>↻</span>';
      mensagemJogo.textContent = 'Parabéns! Você concluiu todos os setores.';
    }

  } else {
    estadoJogo = 'derrota';

    mostrarMensagem(
      'SINAL PERDIDO',
      'A nave foi danificada.',
      'Você ficou sem vidas antes de abrir o portal. Reinicie o setor e tente outra estratégia.'
    );

    botaoInicio.innerHTML = 'Tentar novamente <span>↻</span>';
    mensagemJogo.textContent = 'Missão encerrada. Reinicie para tentar novamente.';
  }

  painel.classList.remove('oculto');
}

function desenharFundo() {
  ctx.fillStyle = '#0e151b';
  ctx.fillRect(0, 0, largura, altura);
  ctx.fillStyle = '#34434c';
  for (let i = 0; i < 38; i++) {
    let x = (i * 137 + 31) % largura;
    let y = (i * 83 + 19) % altura;
    ctx.fillRect(x, y, 2, 2);
  }
  let corPortal = '#46535d';
  let corTexto = '#71808a';
  let texto = 'SAÍDA BLOQUEADA';
  if (portalAberto()) {
    corPortal = '#cbf36a';
    corTexto = '#cbf36a';
    texto = 'SAÍDA ABERTA';
  }
  ctx.beginPath();
  ctx.arc(largura / 2, 27, 15, 0, Math.PI * 2);
  ctx.strokeStyle = corPortal;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = corTexto;
  ctx.font = '9px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(texto, largura / 2, 55);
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

function desenharNucleos() {
  for (let i = 0; i < nucleos.length; i++) {
    let nucleo = nucleos[i];
    if (!nucleo.coletado) {
      // O seno varia o raio para criar um efeito pulsante.
      let raio = nucleo.raio + Math.sin(tempoAnimacao + i) * 2;
      ctx.beginPath();
      ctx.arc(nucleo.x, nucleo.y, raio, 0, Math.PI * 2);
      ctx.fillStyle = '#cbf36a';
      ctx.fill();
      ctx.fillStyle = '#172014';
      ctx.fillRect(nucleo.x - 2, nucleo.y - 5, 4, 10);
      ctx.fillRect(nucleo.x - 5, nucleo.y - 2, 10, 4);
    }
  }
}

function desenharDrones() {
  for (let i = 0; i < drones.length; i++) {
    let drone = drones[i];
    if (drone.vivo) {
      ctx.beginPath();
      ctx.arc(drone.x, drone.y, drone.raio, 0, Math.PI * 2);
      ctx.fillStyle = '#ff795e';
      ctx.fill();
      ctx.fillStyle = '#321b1c';
      ctx.fillRect(drone.x - 5, drone.y - 2, 10, 4);
    }
  }
}

function desenharTiros() {
  ctx.fillStyle = '#e9f6a9';
  for (let i = 0; i < tiros.length; i++) {
    ctx.beginPath();
    ctx.arc(tiros[i].x, tiros[i].y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function atualizar() {
  if (estadoJogo == 'jogando') {
    moverNave();
    disparar();
    moverTiros();
    moverDrones();
    verificarColisoes();
    atualizarPainel();
    tempoAnimacao = tempoAnimacao + 0.06;
  }
}

// Ciclo de animação apresentado na Aula 08: atualizar, desenhar e repetir.
function desenhar() {
  atualizar();
  desenharFundo();
  desenharNucleos();
  desenharDrones();
  desenharTiros();
  desenharNave();
  requestAnimationFrame(desenhar);
}

// Ajusta a resolução sem alterar o tamanho visual do Canvas.
// A escala de pixels mantém os desenhos nítidos em telas de alta densidade.
function ajustarCanvas() {
  let larguraAnterior = largura;
  let alturaAnterior = altura;
  largura = canvas.clientWidth;
  altura = canvas.clientHeight;
  let escala = window.devicePixelRatio || 1;
  canvas.width = largura * escala;
  canvas.height = altura * escala;
  ctx.setTransform(escala, 0, 0, escala, 0, 0);

  // Em uma mudança de tamanho, conserva as posições relativas da partida.
  if (larguraAnterior > 0 && alturaAnterior > 0) {
    let proporcaoX = largura / larguraAnterior;
    let proporcaoY = altura / alturaAnterior;
    redimensionarObjeto(nave, proporcaoX, proporcaoY);
    for (let i = 0; i < nucleos.length; i++) {
      redimensionarObjeto(nucleos[i], proporcaoX, proporcaoY);
    }
    for (let i = 0; i < drones.length; i++) {
      redimensionarObjeto(drones[i], proporcaoX, proporcaoY);
    }
    for (let i = 0; i < tiros.length; i++) {
      redimensionarObjeto(tiros[i], proporcaoX, proporcaoY);
    }
  }
}

function redimensionarObjeto(objeto, proporcaoX, proporcaoY) {
  objeto.x = objeto.x * proporcaoX;
  objeto.y = objeto.y * proporcaoY;
}

// Botões e teclado (eventos da Aula 08).
function iniciarPeloBotao() {
  if (estadoJogo == 'vitoria') {
    setor++;
    if (setor > 3) {
      setor = 1;
    }
  }
  iniciarJogo();
}

botaoInicio.addEventListener('click', iniciarPeloBotao);
botaoReiniciar.addEventListener('click', reiniciarJogo);
botaoAnterior.addEventListener('click', function () {
  mudarSetor(-1);
});
botaoProximo.addEventListener('click', function () {
  mudarSetor(1);
});

window.addEventListener('keydown', function (evento) {
  let tecla = evento.key;
  teclas[tecla] = true;
  if (tecla == 'r' || tecla == 'R') {
    if (!evento.repeat) {
      reiniciarJogo();
    }
  }
  if (tecla == 'ArrowUp' || tecla == 'ArrowDown' ||
      tecla == 'ArrowLeft' || tecla == 'ArrowRight' || tecla == ' ') {
    evento.preventDefault();
  }
});
window.addEventListener('keyup', function (evento) {
  let tecla = evento.key;
  teclas[tecla] = false;
});
window.addEventListener('blur', function () {
  teclas = {};
});
window.addEventListener('resize', ajustarCanvas);

// Primeira execução: prepara a tela antes de iniciar a missão.
ajustarCanvas();
prepararSetor();
desenhar();
