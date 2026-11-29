// Menu responsivo: o botão abre ou fecha a navegação.
const botaoMenu = document.getElementById('botao-menu');
const navegacao = document.getElementById('navegacao');
let menuAberto = false;

function alternarMenu() {
  if (menuAberto) {
    navegacao.classList.remove('aberto');
    botaoMenu.setAttribute('aria-expanded', 'false');
    botaoMenu.setAttribute('aria-label', 'Abrir menu');
    menuAberto = false;
  } else {
    navegacao.classList.add('aberto');
    botaoMenu.setAttribute('aria-expanded', 'true');
    botaoMenu.setAttribute('aria-label', 'Fechar menu');
    menuAberto = true;
  }
}

botaoMenu.addEventListener('click', alternarMenu);
