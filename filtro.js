/* Filtro por categoria da Vulkano Store (página de roupas)
   - Caixas de seleção em .filtros, cada uma com value igual a uma categoria
   - Cada produto lista as suas categorias em data-categorias (separadas por espaço)
   - "Todas" mostra tudo; ao marcar categorias, aparecem as peças de qualquer uma delas */
(function () {
  "use strict";

  var caixas = Array.prototype.slice.call(document.querySelectorAll(".filtros input[type='checkbox']"));
  if (!caixas.length) return;

  var produtos = Array.prototype.slice.call(document.querySelectorAll(".grade .produto"));
  var vazio = document.getElementById("filtro-vazio");
  var status = document.getElementById("filtro-status");

  var todas = caixas.filter(function (c) { return c.value === "todas"; })[0];
  var categorias = caixas.filter(function (c) { return c.value !== "todas"; });

  function selecionadas() {
    return categorias
      .filter(function (c) { return c.checked; })
      .map(function (c) { return c.value; });
  }

  function aplicar() {
    var escolhidas = selecionadas();
    var visiveis = 0;

    produtos.forEach(function (produto) {
      var dele = (produto.dataset.categorias || "").split(/\s+/).filter(Boolean);
      var mostrar = escolhidas.length === 0 ||
        escolhidas.some(function (c) { return dele.indexOf(c) !== -1; });

      produto.hidden = !mostrar;
      if (mostrar) visiveis++;
    });

    if (vazio) vazio.hidden = visiveis > 0;
    if (status) {
      status.textContent = visiveis === 1 ? "1 produto encontrado" : visiveis + " produtos encontrados";
    }
  }

  caixas.forEach(function (caixa) {
    caixa.addEventListener("change", function () {
      if (caixa === todas) {
        // "Todas" limpa as outras e não pode ficar desmarcada sozinha
        todas.checked = true;
        categorias.forEach(function (c) { c.checked = false; });
      } else if (todas) {
        // sem nenhuma categoria marcada, volta para "Todas"
        todas.checked = selecionadas().length === 0;
      }
      aplicar();
    });
  });

  aplicar();
})();
