/* Janela do produto da Vulkano Store
   Usado nas páginas que têm produtos (tenis.html, roupas.html...).
   Precisa de: o <dialog id="pd"> na página, os cards <article class="produto">
   com data-codigo, data-imagens e data-estoque, e o carrinho.js carregado antes.
   NÃO use junto com o script da janela que está dentro do index.html
   (se usar os dois na mesma página, o produto entra duas vezes no carrinho). */
(function () {
  "use strict";

  var pd = document.getElementById("pd");
  if (!pd) return;

  var principal = document.getElementById("pd-principal");
  var minis = document.getElementById("pd-miniaturas");
  var pontos = document.getElementById("pd-pontos");
  var listaTam = document.getElementById("pd-tamanhos");
  var aviso = document.getElementById("pd-aviso");
  var anterior = document.getElementById("pd-anterior");
  var proxima = document.getElementById("pd-proxima");
  var confirmar = document.getElementById("pd-confirmar");

  var imagens = [];
  var indice = 0;
  var tamanho = null;
  var nomeAtual = "";
  var cardAtual = null;

  function mostrar(i) {
    indice = (i + imagens.length) % imagens.length;
    principal.src = imagens[indice];
    principal.alt = nomeAtual + " - foto " + (indice + 1);
    Array.prototype.forEach.call(minis.querySelectorAll(".pd-mini"), function (m, k) {
      m.setAttribute("aria-current", k === indice ? "true" : "false");
    });
    Array.prototype.forEach.call(pontos.querySelectorAll(".pd-ponto"), function (p, k) {
      p.classList.toggle("ativo", k === indice);
    });
  }

  function montarFotos(card) {
    imagens = (card.dataset.imagens || "")
      .split(",")
      .map(function (s) { return s.trim(); })
      .filter(Boolean);

    if (!imagens.length) {
      var img = card.querySelector("img");
      if (img) imagens = [img.getAttribute("src")];
    }

    minis.innerHTML = "";
    pontos.innerHTML = "";

    imagens.forEach(function (src, k) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "pd-mini";
      b.setAttribute("aria-label", "Ver foto " + (k + 1));
      var im = document.createElement("img");
      im.src = src;
      im.alt = "";
      b.appendChild(im);
      b.addEventListener("click", function () { mostrar(k); });
      minis.appendChild(b);

      var p = document.createElement("span");
      p.className = "pd-ponto";
      pontos.appendChild(p);
    });

    var varias = imagens.length > 1;
    minis.hidden = !varias;
    pontos.hidden = !varias;
    anterior.hidden = !varias;
    proxima.hidden = !varias;

    if (imagens.length) {
      mostrar(0);
    } else {
      principal.removeAttribute("src");
      principal.alt = "";
    }
  }

  function montarTamanhos(card) {
    listaTam.innerHTML = "";
    tamanho = null;
    aviso.textContent = "";
    var total = 0;

    (card.dataset.estoque || "").split(",").forEach(function (par) {
      var partes = par.split(":");
      var n = (partes[0] || "").trim();
      var qtd = parseInt(partes[1], 10);
      if (!n || !(qtd > 0)) return;
      total += qtd;

      var b = document.createElement("button");
      b.type = "button";
      b.className = "pd-tam";
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", "false");

      var forte = document.createElement("strong");
      forte.textContent = n;
      var sub = document.createElement("span");
      sub.textContent = qtd;
      b.appendChild(forte);
      b.appendChild(sub);

      b.addEventListener("click", function () {
        tamanho = n;
        Array.prototype.forEach.call(listaTam.querySelectorAll(".pd-tam"), function (x) {
          x.setAttribute("aria-checked", x === b ? "true" : "false");
        });
        aviso.textContent = "";
      });

      listaTam.appendChild(b);
    });

    document.getElementById("pd-estoque").textContent = total > 0 ? "\u2713 Estoque: " + total : "Esgotado";
    confirmar.disabled = total === 0;
  }

  function abrir(btn) {
    var card = btn.closest(".produto");
    if (!card) return;

    cardAtual = card;
    nomeAtual = card.querySelector("h3").textContent;

    document.getElementById("pd-nome").textContent = nomeAtual;
    document.getElementById("pd-preco").textContent = card.querySelector(".preco").textContent;
    document.getElementById("pd-codigo").textContent = card.dataset.codigo ? "#" + card.dataset.codigo : "";

    montarFotos(card);
    montarTamanhos(card);
    pd.showModal();
  }

  Array.prototype.forEach.call(document.querySelectorAll(".abrir-produto"), function (btn) {
    btn.addEventListener("click", function () { abrir(btn); });
  });

  anterior.addEventListener("click", function () { mostrar(indice - 1); });
  proxima.addEventListener("click", function () { mostrar(indice + 1); });
  document.getElementById("pd-fechar").addEventListener("click", function () { pd.close(); });

  pd.addEventListener("keydown", function (e) {
    if (imagens.length < 2) return;
    if (e.key === "ArrowLeft") mostrar(indice - 1);
    if (e.key === "ArrowRight") mostrar(indice + 1);
  });

  confirmar.addEventListener("click", function () {
    if (!tamanho) {
      aviso.textContent = "Escolha um tamanho para continuar.";
      return;
    }
    if (!window.Carrinho) {
      aviso.textContent = "Não foi possível adicionar. Confira se o carrinho.js está na pasta do site.";
      return;
    }

    var precoTexto = cardAtual.querySelector(".preco").textContent;
    var preco = parseFloat(precoTexto.replace(/[^\d,]/g, "").replace(",", "."));

    window.Carrinho.adicionar({
      id: (cardAtual.dataset.codigo || nomeAtual) + "-" + tamanho,
      nome: nomeAtual,
      preco: preco,
      tamanho: tamanho,
      imagem: imagens[0] || ""
    });
    pd.close();
  });
})();
