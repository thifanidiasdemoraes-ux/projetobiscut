// Configuração da chave Pix da loja (substitua pelos dados reais)
const CONFIG_PIX = {
  chave: "chave-pix-artsdaari@exemplo.com",
  recebedor: "Art's da Ari"
};

// Contatos dos vendedores para WhatsApp
const CONTATOS_VENDEDORES = [
  { nome: "Thifani", exibicao: "(11) 94909-1878", whatsapp: "5511949091878" },
  { nome: "Isaac", exibicao: "(11) 95819-7975", whatsapp: "5511958197975" },
  { nome: "Ariane", exibicao: "(11) 98191-3102", whatsapp: "5511981913102" },
  { nome: "Ariane", exibicao: "(11) 96251-8376", whatsapp: "5511962518376" }
];

const NOME_LOJA = "Art's da Ari";
let mensagemVendedorAtual = "";

// Credenciais de acesso do dono
const CREDENCIAIS_DONO = {
  cpf: "54433879878",
  senha: "091523"
};

// Dados dos produtos de Biscuit
const produtos = [
  { id: 1, nome: "vela tematica", preco: "100,00", img: "1.jpg" },
  { id: 2, nome: "Vela tematica", preco: "130,00", img: "2.jpg" },
  { id: 3, nome: "vela tematica", preco: "110,00", img: "3.jpg" },
  { id: 4, nome: "vela tematica", preco: "140,00", img: "4.jpg" },
  { id: 5, nome: "vela tematica", preco: "160,00", img: "5.jpg" },
  { id: 6, nome: "vela tematica", preco: "60,00", img: "6.jpg" },
  { id: 7, nome: "vela tematica", preco: "110,00", img: "7.jpg" },
  { id: 8, nome: "vela tematica", preco: "230,00", img: "8.jpg" },
  { id: 9, nome: "vela tematica", preco: "190,00", img: "9.jpg" },
  { id: 10, nome: "vela tematica", preco: "250,00", img: "10.jpg" },
  { id: 11, nome: "vela tematica", preco: "110,00", img: "11.jpg" },
  { id: 12, nome: "vela tematica", preco: "85,00", img: "12.jpg" },
  { id: 13, nome: "vela tematica", preco: "210,00", img: "13.jpg" },
  { id: 14, nome: "vela tematica", preco: "120,00", img: "14.jpg" },
  { id: 15, nome: "vela tematica", preco: "90,00", img: "15.jpg" },
  { id: 16, nome: "vela tematica", preco: "290,00", img: "16.jpg" }
];

// Estado do carrinho e dos pedidos
let carrinho = [];
let pedidos = [];

// Converte string "100,00" em número 100.00
function parsePreco(precoStr) {
  return Number(String(precoStr).replace(/\./g, "").replace(",", ".")) || 0;
}

// Formata número 100.00 em "R$ 100,00"
function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

// Mantém apenas dígitos numéricos do CPF
function limparCpf(cpfStr) {
  return String(cpfStr || "").replace(/\D/g, "");
}

// Renderiza os botões de contato dos vendedores no modal
function renderizarListaVendedores() {
  const listaEl = document.getElementById("listaVendedores");
  listaEl.innerHTML = CONTATOS_VENDEDORES.map((vendedor, idx) => `
    <button type="button" class="btn-contato-vendedor" onclick="chamarVendedorPorIndice(${idx})">
      <span class="vendedor-contato-info">
        <i class="fa-brands fa-whatsapp"></i>
        <strong>${vendedor.nome}</strong>
      </span>
      <span class="vendedor-fone">${vendedor.exibicao}</span>
    </button>
  `).join("");
}

function abrirModalVendedor(mensagem, subtitulo) {
  mensagemVendedorAtual = mensagem;
  document.getElementById("vendedorModalSubtitulo").textContent =
    subtitulo || "Escolha um contato para iniciar a conversa no WhatsApp:";
  renderizarListaVendedores();
  document.getElementById("vendedorModal").hidden = false;
  atualizarBloqueioRolagemModal();
}

function fecharModalVendedor() {
  document.getElementById("vendedorModal").hidden = true;
  atualizarBloqueioRolagemModal();
}

function chamarVendedorPorIndice(idx) {
  const vendedor = CONTATOS_VENDEDORES[idx];
  if (!vendedor) return;
  const url = `https://wa.me/${vendedor.whatsapp}?text=${encodeURIComponent(mensagemVendedorAtual)}`;
  window.open(url, "_blank", "noopener,noreferrer");
  fecharModalVendedor();
}

// Falar com o vendedor a partir do rodapé
function falarComVendedorGeral() {
  abrirModalVendedor(
    `Olá! Gostaria de falar com o vendedor da *${NOME_LOJA}* sobre as velas temáticas e encomendas em biscuit.`,
    "Escolha com quem deseja falar no WhatsApp:"
  );
}

// Falar com o vendedor enviando os itens do carrinho
function falarComVendedorCarrinho() {
  if (carrinho.length === 0) return;

  const itensTexto = carrinho
    .map(item => `• ${item.quantidade}x ${item.nome} (${formatarMoeda(item.precoUnitario * item.quantidade)})`)
    .join("\n");
  const totalTexto = formatarMoeda(calcularTotalCarrinho());

  abrirModalVendedor(
    `Olá! Gostaria de falar com o vendedor da *${NOME_LOJA}* sobre meu carrinho:\n\n${itensTexto}\n\n*Total:* ${totalTexto}`,
    "Escolha com quem deseja enviar seu carrinho no WhatsApp:"
  );
}

// Salvar e carregar carrinho no localStorage
function salvarCarrinho() {
  localStorage.setItem("carrinho_artsdaari", JSON.stringify(carrinho));
}

function carregarCarrinhoSalvo() {
  try {
    const salvo = JSON.parse(localStorage.getItem("carrinho_artsdaari"));
    if (Array.isArray(salvo)) {
      carrinho = salvo;
    }
  } catch {
    carrinho = [];
  }
}

// Salvar e carregar pedidos no localStorage
function salvarPedidos() {
  localStorage.setItem("pedidos_artsdaari", JSON.stringify(pedidos));
}

function carregarPedidosSalvos() {
  try {
    const salvos = JSON.parse(localStorage.getItem("pedidos_artsdaari"));
    if (Array.isArray(salvos)) {
      pedidos = salvos;
    }
  } catch {
    pedidos = [];
  }
}

// Renderização dos produtos
function renderizarProdutos() {
  const container = document.getElementById("gridProdutos");
  container.innerHTML = "";

  produtos.forEach(prod => {
    const cardHTML = `
      <div class="card">
        <div class="card-img-wrapper">
          <img src="${prod.img}" alt="${prod.nome}" loading="lazy">
        </div>
        <div class="card-content">
          <div>
            <h3>${prod.nome}</h3>
            <div class="preco">R$ ${prod.preco}</div>
          </div>
          <button type="button" class="btn-comprar" onclick="comprarItem(${prod.id})">
            <i class="fa-solid fa-cart-shopping"></i> Adicionar ao Carrinho
          </button>
        </div>
      </div>
    `;
    container.innerHTML += cardHTML;
  });
}

// Ação ao clicar no botão do produto -> adiciona e abre o carrinho sem bloquear a vitrine
function comprarItem(idProduto) {
  const produto = produtos.find(p => p.id === idProduto);
  if (!produto) return;

  const itemExistente = carrinho.find(item => item.id === produto.id);
  if (itemExistente) {
    itemExistente.quantidade += 1;
  } else {
    carrinho.push({
      id: produto.id,
      nome: produto.nome,
      precoUnitario: parsePreco(produto.preco),
      img: produto.img,
      quantidade: 1
    });
  }

  salvarCarrinho();
  renderizarCarrinho();
  abrirCarrinho();
}

// Alterar quantidade de um item no carrinho
function alterarQuantidade(idProduto, delta) {
  const item = carrinho.find(i => i.id === idProduto);
  if (!item) return;

  item.quantidade += delta;
  if (item.quantidade <= 0) {
    carrinho = carrinho.filter(i => i.id !== idProduto);
  }

  salvarCarrinho();
  renderizarCarrinho();
}

// Remover item do carrinho
function removerItemCarrinho(idProduto) {
  carrinho = carrinho.filter(i => i.id !== idProduto);
  salvarCarrinho();
  renderizarCarrinho();
}

// Limpar carrinho
function limparCarrinho() {
  carrinho = [];
  salvarCarrinho();
  renderizarCarrinho();
}

// Calcular total do carrinho
function calcularTotalCarrinho() {
  return carrinho.reduce((soma, item) => soma + item.precoUnitario * item.quantidade, 0);
}

// Renderizar itens, contador e total do carrinho
function renderizarCarrinho() {
  const listaEl = document.getElementById("carrinhoItens");
  const totalEl = document.getElementById("carrinhoTotal");
  const badgeEl = document.getElementById("contadorCarrinho");
  const btnPixEl = document.getElementById("btnPixCarrinho");
  const btnWhatsappEl = document.getElementById("btnWhatsappCarrinho");
  const btnLimparEl = document.getElementById("btnLimparCarrinho");

  const totalItens = carrinho.reduce((acc, item) => acc + item.quantidade, 0);
  const totalValor = calcularTotalCarrinho();

  badgeEl.textContent = totalItens;
  totalEl.textContent = formatarMoeda(totalValor);

  const temItens = carrinho.length > 0;
  btnPixEl.disabled = !temItens;
  btnWhatsappEl.disabled = !temItens;
  btnLimparEl.disabled = !temItens;

  if (!temItens) {
    listaEl.innerHTML = `
      <div class="carrinho-vazio">
        <i class="fa-solid fa-basket-shopping" style="font-size: 2rem; margin-bottom: 0.6rem; display: block;"></i>
        Seu carrinho está vazio.<br>Adicione produtos para pagar com Pix.
      </div>
    `;
    return;
  }

  listaEl.innerHTML = carrinho.map(item => `
    <div class="carrinho-item">
      <img src="${item.img}" alt="${item.nome}">
      <div class="carrinho-item-info">
        <div class="carrinho-item-nome">${item.nome}</div>
        <div class="carrinho-item-preco">${formatarMoeda(item.precoUnitario * item.quantidade)}</div>
        <div class="carrinho-qtd-controles">
          <button type="button" class="btn-qtd" onclick="alterarQuantidade(${item.id}, -1)" aria-label="Diminuir quantidade">-</button>
          <span>${item.quantidade}</span>
          <button type="button" class="btn-qtd" onclick="alterarQuantidade(${item.id}, 1)" aria-label="Aumentar quantidade">+</button>
        </div>
      </div>
      <button type="button" class="btn-remover-item" onclick="removerItemCarrinho(${item.id})" title="Remover item" aria-label="Remover item">
        <i class="fa-solid fa-trash"></i>
      </button>
    </div>
  `).join("");
}

// Abrir e fechar painel lateral do carrinho (mantendo a página navegável)
function abrirCarrinho() {
  const overlay = document.getElementById("carrinhoOverlay");
  overlay.hidden = false;
}

function fecharCarrinho() {
  const overlay = document.getElementById("carrinhoOverlay");
  if (!document.getElementById("pixModal").hidden) return;
  overlay.hidden = true;
}

function atualizarBloqueioRolagemModal() {
  const algumModalAberto =
    !document.getElementById("pixModal").hidden ||
    !document.getElementById("vendedorModal").hidden ||
    !document.getElementById("adminLoginModal").hidden ||
    !document.getElementById("adminPedidosModal").hidden;
  document.body.style.overflow = algumModalAberto ? "hidden" : "";
}

// Abrir modal Pix a partir do botão dentro do carrinho
function pagarCarrinhoComPix() {
  if (carrinho.length === 0) return;

  const totalValor = calcularTotalCarrinho();
  const resumo = carrinho.map(i => `${i.quantidade}x ${i.nome}`).join(", ");
  const modal = document.getElementById("pixModal");

  document.getElementById("pixResumoItens").textContent = resumo;
  document.getElementById("pixProdutoPreco").textContent = formatarMoeda(totalValor);
  document.getElementById("pixChaveTexto").textContent = CONFIG_PIX.chave;
  document.getElementById("pixCopiadoMsg").textContent = "";

  modal.hidden = false;
  atualizarBloqueioRolagemModal();
}

// Fechar modal Pix
function fecharModalPix() {
  const modal = document.getElementById("pixModal");
  modal.hidden = true;
  atualizarBloqueioRolagemModal();
}

// Copiar chave Pix para a área de transferência
async function copiarChavePix() {
  const feedback = document.getElementById("pixCopiadoMsg");
  try {
    await navigator.clipboard.writeText(CONFIG_PIX.chave);
    feedback.textContent = "Chave Pix copiada!";
  } catch {
    feedback.textContent = "Não foi possível copiar automaticamente. Selecione e copie a chave.";
  }
}

// Confirmar intenção de pagamento Pix do carrinho e salvar pedido para o dono
function confirmarPagamentoPix() {
  const resumo = document.getElementById("pixResumoItens").textContent;
  const valor = document.getElementById("pixProdutoPreco").textContent;

  pedidos.unshift({
    id: Date.now(),
    data: new Date().toLocaleString("pt-BR"),
    resumo,
    valor,
    status: "Pix confirmado pelo cliente"
  });
  salvarPedidos();

  alert(`Pagamento Pix registado para: ${resumo} (${valor}). Envie o comprovativo para ${CONFIG_PIX.recebedor}.`);
  fecharModalPix();
  limparCarrinho();
  fecharCarrinho();
}

// Login e painel de pedidos do dono
function abrirLoginAdmin() {
  const modal = document.getElementById("adminLoginModal");
  document.getElementById("adminCpf").value = "";
  document.getElementById("adminSenha").value = "";
  document.getElementById("adminLoginErro").textContent = "";
  modal.hidden = false;
  atualizarBloqueioRolagemModal();
  document.getElementById("adminCpf").focus();
}

function fecharLoginAdmin() {
  const modal = document.getElementById("adminLoginModal");
  modal.hidden = true;
  atualizarBloqueioRolagemModal();
}

function entrarPainelAdmin(event) {
  event.preventDefault();
  const cpfDigitado = limparCpf(document.getElementById("adminCpf").value);
  const senhaDigitada = document.getElementById("adminSenha").value.trim();
  const erroEl = document.getElementById("adminLoginErro");

  if (cpfDigitado === CREDENCIAIS_DONO.cpf && senhaDigitada === CREDENCIAIS_DONO.senha) {
    erroEl.textContent = "";
    fecharLoginAdmin();
    abrirPedidosAdmin();
  } else {
    erroEl.textContent = "CPF ou senha inválidos.";
  }
}

function renderizarPedidosAdmin() {
  const listaEl = document.getElementById("listaPedidosAdmin");
  if (pedidos.length === 0) {
    listaEl.innerHTML = `<p class="carrinho-vazio">Nenhum pedido registrado até o momento.</p>`;
    return;
  }

  listaEl.innerHTML = pedidos.map((pedido, index) => `
    <div class="admin-pedido-card">
      <div class="admin-pedido-topo">
        <strong>Pedido #${pedidos.length - index}</strong>
        <span>${pedido.data}</span>
      </div>
      <div class="admin-pedido-itens">${pedido.resumo}</div>
      <div class="admin-pedido-total">${pedido.valor}</div>
    </div>
  `).join("");
}

function abrirPedidosAdmin() {
  renderizarPedidosAdmin();
  document.getElementById("adminPedidosModal").hidden = false;
  atualizarBloqueioRolagemModal();
}

function fecharPedidosAdmin() {
  document.getElementById("adminPedidosModal").hidden = true;
  atualizarBloqueioRolagemModal();
}

function limparPedidosAdmin() {
  pedidos = [];
  salvarPedidos();
  renderizarPedidosAdmin();
}

// Função para alterar entre Modo Claro e Escuro
function setTheme(theme) {
  const body = document.body;
  const btnLight = document.getElementById("btnLight");
  const btnDark = document.getElementById("btnDark");

  if (theme === 'dark') {
    body.classList.add('dark-theme');
    btnDark.classList.add('active');
    btnLight.classList.remove('active');
    localStorage.setItem('theme', 'dark');
  } else {
    body.classList.remove('dark-theme');
    btnLight.classList.add('active');
    btnDark.classList.remove('active');
    localStorage.setItem('theme', 'light');
  }
}

// Carregar o tema preferido salvo no navegador
function carregarTemaSalvo() {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark') {
    setTheme('dark');
  } else {
    setTheme('light');
  }
}

// Executa ao carregar a página
document.addEventListener("DOMContentLoaded", () => {
  carregarCarrinhoSalvo();
  carregarPedidosSalvos();
  renderizarProdutos();
  renderizarCarrinho();
  carregarTemaSalvo();

  const carrinhoOverlay = document.getElementById("carrinhoOverlay");
  const vendedorModal = document.getElementById("vendedorModal");
  const pixModal = document.getElementById("pixModal");
  const adminLoginModal = document.getElementById("adminLoginModal");
  const adminPedidosModal = document.getElementById("adminPedidosModal");

  vendedorModal.addEventListener("click", (event) => {
    if (event.target === vendedorModal) {
      fecharModalVendedor();
    }
  });

  pixModal.addEventListener("click", (event) => {
    if (event.target === pixModal) {
      fecharModalPix();
    }
  });

  adminLoginModal.addEventListener("click", (event) => {
    if (event.target === adminLoginModal) {
      fecharLoginAdmin();
    }
  });

  adminPedidosModal.addEventListener("click", (event) => {
    if (event.target === adminPedidosModal) {
      fecharPedidosAdmin();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (!pixModal.hidden) {
        fecharModalPix();
      } else if (!vendedorModal.hidden) {
        fecharModalVendedor();
      } else if (!adminLoginModal.hidden) {
        fecharLoginAdmin();
      } else if (!adminPedidosModal.hidden) {
        fecharPedidosAdmin();
      } else if (!carrinhoOverlay.hidden) {
        fecharCarrinho();
      }
    }
  });
});