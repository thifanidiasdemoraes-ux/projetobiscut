// Configuração da chave Pix da loja
const CONFIG_PIX = {
  chave: "33297465890", // CPF sem pontuação para o padrão EMV do Banco Central
  chaveExibicao: "332.974.658-90",
  recebedor: "ARTS DA ARI",
  cidade: "SAO PAULO"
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

// Dados dos produtos de Biscuit (primeiro card com a imagem enviada: 4_2.jpeg)
const produtos = [
  { id: 1, nome: "Vela Tematica", preco: "100,00", img: "4_2.jpeg" },
  { id: 2, nome: "Vela Simples", preco: "130,00", img: "2.jpg" },
  { id: 3, nome: "Potes Decorativos", preco: "110,00", img: "3.jpg" },
  { id: 4, nome: "Pote de Alimento", preco: "140,00", img: "4.jpg" },
  { id: 5, nome: "Lembrancinhas", preco: "160,00", img: "5.jpg" }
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

// --- Gerador Oficial de Payload EMV Pix (Copia e Cola + QR Code) ---
function formatarCampoEMV(id, valor) {
  const tamanho = String(valor.length).padStart(2, "0");
  return `${id}${tamanho}${valor}`;
}

function normalizarTextoPix(texto, limite) {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .trim()
    .toUpperCase()
    .slice(0, limite);
}

function calcularCRC16(payload) {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function gerarPayloadPix(valorTotal) {
  const chave = CONFIG_PIX.chave;
  const nomeRecebedor = normalizarTextoPix(CONFIG_PIX.recebedor, 25) || "LOJA";
  const cidadeRecebedor = normalizarTextoPix(CONFIG_PIX.cidade, 15) || "SAO PAULO";
  const valorFormatado = Number(valorTotal).toFixed(2);

  // Merchant Account Information (GUI + Chave Pix)
  const gui = formatarCampoEMV("00", "br.gov.bcb.pix");
  const chaveCampo = formatarCampoEMV("01", chave);
  const merchantAccountInfo = formatarCampoEMV("26", `${gui}${chaveCampo}`);

  // Additional Data Field (TxID)
  const txid = formatarCampoEMV("05", "ARTSDAARI");
  const additionalData = formatarCampoEMV("62", txid);

  const payloadSemCRC = [
    formatarCampoEMV("00", "01"),              // Payload Format Indicator
    merchantAccountInfo,                       // Chave Pix
    formatarCampoEMV("52", "0000"),            // Merchant Category Code
    formatarCampoEMV("53", "986"),             // Moeda BRL (986)
    formatarCampoEMV("54", valorFormatado),    // Valor da transação
    formatarCampoEMV("58", "BR"),              // País
    formatarCampoEMV("59", nomeRecebedor),     // Nome do recebedor
    formatarCampoEMV("60", cidadeRecebedor),   // Cidade do recebedor
    additionalData,                            // TxID
    "6304"                                     // Início do CRC16
  ].join("");

  const crc = calcularCRC16(payloadSemCRC);
  return `${payloadSemCRC}${crc}`;
}

// Modal QR Code do Instagram
function abrirModalInstagram() {
  document.getElementById("instagramModal").hidden = false;
  atualizarBloqueioRolagemModal();
}

function fecharModalInstagram() {
  document.getElementById("instagramModal").hidden = true;
  atualizarBloqueioRolagemModal();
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

// Falar com o vendedor sobre um produto específico antes de finalizar o pedido
function falarComVendedorProduto(idProduto) {
  const produto = produtos.find(p => p.id === idProduto);
  if (!produto) return;

  abrirModalVendedor(
    `Olá! Gostaria de falar com o vendedor da *${NOME_LOJA}* antes de finalizar meu pedido.\n\n*Produto escolhido:* ${produto.nome} (R$ ${produto.preco})`,
    `Escolha com quem você quer fechar o produto "${produto.nome}" (R$ ${produto.preco}) no WhatsApp:`
  );
}

// Falar com o vendedor a partir do rodapé
function falarComVendedorGeral() {
  abrirModalVendedor(
    `Olá! Gostaria de falar com o vendedor da *${NOME_LOJA}* sobre as velas, potes, lembrancinhas e encomendas em biscuit.`,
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
          <div class="card-acoes">
            <button type="button" class="btn-comprar" onclick="comprarItem(${prod.id})">
              <i class="fa-solid fa-cart-shopping"></i> Adicionar ao Carrinho
            </button>
            <button type="button" class="btn-vendedor-card" onclick="falarComVendedorProduto(${prod.id})">
              <i class="fa-brands fa-whatsapp"></i> Falar com vendedor
            </button>
          </div>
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
    !document.getElementById("instagramModal").hidden ||
    !document.getElementById("adminLoginModal").hidden ||
    !document.getElementById("adminPedidosModal").hidden;
  document.body.style.overflow = algumModalAberto ? "hidden" : "";
}

// Abrir modal Pix a partir do botão dentro do carrinho, gerando QR Code e Copia e Cola
function pagarCarrinhoComPix() {
  if (carrinho.length === 0) return;

  const totalValor = calcularTotalCarrinho();
  const resumo = carrinho.map(i => `${i.quantidade}x ${i.nome}`).join(", ");
  const modal = document.getElementById("pixModal");
  const codigoPixCopiaECola = gerarPayloadPix(totalValor);

  document.getElementById("pixResumoItens").textContent = resumo;
  document.getElementById("pixProdutoPreco").textContent = formatarMoeda(totalValor);
  document.getElementById("pixChaveTexto").textContent = CONFIG_PIX.chaveExibicao;
  document.getElementById("pixCopiaColaTexto").value = codigoPixCopiaECola;
  document.getElementById("pixCopiadoMsg").textContent = "";

  // Renderiza o QR Code limpo
  const qrContainer = document.getElementById("pixQrCode");
  qrContainer.innerHTML = "";
  if (typeof QRCode !== "undefined") {
    new QRCode(qrContainer, {
      text: codigoPixCopiaECola,
      width: 180,
      height: 180,
      colorDark: "#000000",
      colorLight: "#ffffff",
      correctLevel: QRCode.CorrectLevel.M
    });
  }

  modal.hidden = false;
  atualizarBloqueioRolagemModal();
}

// Fechar modal Pix
function fecharModalPix() {
  const modal = document.getElementById("pixModal");
  modal.hidden = true;
  atualizarBloqueioRolagemModal();
}

// Copiar apenas a chave CPF
async function copiarChavePix() {
  const feedback = document.getElementById("pixCopiadoMsg");
  try {
    await navigator.clipboard.writeText(CONFIG_PIX.chave);
    feedback.textContent = "Chave CPF copiada!";
  } catch {
    feedback.textContent = "Não foi possível copiar automaticamente. Selecione e copie a chave.";
  }
}

// Copiar o código Pix Copia e Cola completo (com valor do pedido)
async function copiarPixCopiaECola() {
  const feedback = document.getElementById("pixCopiadoMsg");
  const inputEl = document.getElementById("pixCopiaColaTexto");
  try {
    await navigator.clipboard.writeText(inputEl.value);
    feedback.textContent = "Código Pix Copia e Cola copiado!";
  } catch {
    inputEl.select();
    document.execCommand("copy");
    feedback.textContent = "Código Pix Copia e Cola copiado!";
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

  alert(`Pagamento Pix registrado para: ${resumo} (${valor}). Envie o comprovante para ${NOME_LOJA}.`);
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
  const instagramModal = document.getElementById("instagramModal");
  const pixModal = document.getElementById("pixModal");
  const adminLoginModal = document.getElementById("adminLoginModal");
  const adminPedidosModal = document.getElementById("adminPedidosModal");

  vendedorModal.addEventListener("click", (event) => {
    if (event.target === vendedorModal) {
      fecharModalVendedor();
    }
  });

  instagramModal.addEventListener("click", (event) => {
    if (event.target === instagramModal) {
      fecharModalInstagram();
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
      } else if (!instagramModal.hidden) {
        fecharModalInstagram();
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