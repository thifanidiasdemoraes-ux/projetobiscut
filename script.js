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
          <button class="btn-comprar" onclick="comprarItem('${prod.nome}')">
            <i class="fa-solid fa-cart-shopping"></i> Comprar
          </button>
        </div>
      </div>
    `;
    container.innerHTML += cardHTML;
  });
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

// Ação ao clicar no botão Comprar
function comprarItem(nomeProduto) {
  alert(`Você selecionou o produto: ${nomeProduto}`);
}

// Executa ao carregar a página
document.addEventListener("DOMContentLoaded", () => {
  renderizarProdutos();
  carregarTemaSalvo();
});