let pokemons = [];
let favoritos = JSON.parse(localStorage.getItem("favoritos")) || [];

document.addEventListener("DOMContentLoaded", async () => {
  pokemons = await carregarPokemons();
  preencherTipos();
  renderizarPokemons(pokemons);
  atualizarFavoritos();

  document.getElementById("busca").addEventListener("input", aplicarFiltros);
  document
    .getElementById("filtroTipo")
    .addEventListener("change", aplicarFiltros);
});

async function carregarPokemons() {
  const resposta = await fetch("https://pokeapi.co/api/v2/pokemon?limit=60");
  const dados = await resposta.json();

  const lista = await Promise.all(
    dados.results.map(async (p) => {
      const detalhes = await fetch(p.url);
      return await detalhes.json();
    }),
  );

  return lista;
}

function renderizarPokemons(lista) {
  const area = document.getElementById("listaPokemons");
  area.innerHTML = "";

  lista.forEach((pokemon) => {
    const card = criarCard(pokemon, false);
    area.innerHTML += card;
  });
}

function criarCard(pokemon, isFavorito) {
  const tipos = pokemon.types
    .map((t) => `<span class="tipo bg-primary me-1">${t.type.name}</span>`)
    .join("");
  const botao = isFavorito
    ? `<button class="btn btn-danger mt-2" onclick="removerFavorito('${pokemon.name}')">Remover</button>`
    : `<button class="btn btn-primary mt-2" onclick="favoritar('${pokemon.name}')">Favoritar</button>`;
  return ` <div class="col-md-3"> <div class="card-pokemon text-center p-3"> <img src="${pokemon.sprites.front_default}" class="img-fluid mb-2" alt="${pokemon.name}"> <h5 class="fw-bold text-capitalize">${pokemon.name}</h5> <div class="mb-2"> ${tipos} </div> ${botao} </div> </div> `;
}

function favoritar(nome) {
  console.log("Favoritar foi chamado para:", nome);
  if (!favoritos.includes(nome)) {
    favoritos.push(nome);
    salvarFavoritos();
    atualizarFavoritos();
  }
}

function removerFavorito(nome) {
  favoritos = favoritos.filter((f) => f !== nome);
  salvarFavoritos();
  atualizarFavoritos();
}

function atualizarFavoritos() {
  const area = document.getElementById("favoritos");

  if (favoritos.length === 0) {
    area.innerHTML = `<p class="text-muted">Sua lista de favoritos está vazia.</p>`;
    return;
  }

  const lista = pokemons.filter((p) => favoritos.includes(p.name));
  area.innerHTML = lista.map((p) => criarCard(p, true)).join("");
}

function salvarFavoritos() {
  localStorage.setItem("favoritos", JSON.stringify(favoritos));
}

function aplicarFiltros() {
  const texto = document.getElementById("busca").value.toLowerCase();
  const tipo = document.getElementById("filtroTipo").value;

  let filtrado = pokemons;

  filtrado = filtrado.filter((p) => p.name.includes(texto));

  if (tipo !== "all") {
    filtrado = filtrado.filter((p) =>
      p.types.some((t) => t.type.name === tipo),
    );
  }

  renderizarPokemons(filtrado);
}

function preencherTipos() {
  const select = document.getElementById("filtroTipo");
  const tipos = new Set();

  pokemons.forEach((p) => p.types.forEach((t) => tipos.add(t.type.name)));

  tipos.forEach((tipo) => {
    select.innerHTML += `<option value="${tipo}">${tipo}</option>`;
  });
}
