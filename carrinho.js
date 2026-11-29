/* Carrinho da Vulkano Store
   - Guarda os itens no navegador (localStorage)
   - Atualiza o número ao lado de "Carrinho" em qualquer página
   - Monta a lista de itens e o resumo na página carrinho.html
   Use em TODAS as páginas, antes dos outros scripts:
   <script src="carrinho.js"></script> */
(function () {
    "use strict";

    var CHAVE = "vulkano_carrinho";
    var MAXIMO = 99;

    var ICONE_LIXEIRA =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M3 6h18"></path><path d="M8 6V4h8v2"></path>' +
        '<path d="M19 6l-1 14H6L5 6"></path><path d="M10 11v6M14 11v6"></path></svg>';

    /* ---------- Armazenamento ---------- */

    function ler() {
        try {
            var dados = JSON.parse(localStorage.getItem(CHAVE));
            if (!Array.isArray(dados)) return [];
            return dados.filter(function (i) {
                return i && typeof i.id === "string" &&
                    typeof i.qtd === "number" && typeof i.preco === "number";
            });
        } catch (e) {
            return [];
        }
    }

    function salvar(itens) {
        try { localStorage.setItem(CHAVE, JSON.stringify(itens)); } catch (e) { }
    }

    function formatar(valor) {
        return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    }

    /* ---------- Contador do topo ---------- */

    function atualizarContador() {
        var el = document.getElementById("contador");
        if (!el) return;
        var total = ler().reduce(function (soma, i) { return soma + i.qtd; }, 0);
        el.textContent = total;
    }

    /* ---------- Adicionar produto ---------- */

    function adicionar(item) {
        var preco = Number(item.preco);
        if (!item || !item.id || isNaN(preco)) return;

        var itens = ler();
        var existente = itens.filter(function (i) { return i.id === item.id; })[0];

        if (existente) {
            existente.qtd = Math.min(existente.qtd + 1, MAXIMO);
        } else {
            itens.push({
                id: String(item.id),
                nome: String(item.nome || "Produto"),
                preco: preco,
                tamanho: String(item.tamanho || ""),
                imagem: String(item.imagem || ""),
                qtd: 1
            });
        }

        salvar(itens);
        atualizarContador();
    }

    /* ---------- Página do carrinho ---------- */

    function criarBotao(texto, acao, rotulo) {
        var b = document.createElement("button");
        b.type = "button";
        b.dataset.acao = acao;
        b.setAttribute("aria-label", rotulo);
        b.textContent = texto;
        return b;
    }

    function criarItem(item) {
        var artigo = document.createElement("article");
        artigo.className = "item-carrinho";
        artigo.dataset.id = item.id;

        var foto = document.createElement("div");
        foto.className = "item-foto";
        if (item.imagem) {
            var img = document.createElement("img");
            img.src = item.imagem;
            img.alt = item.nome;
            foto.appendChild(img);
        } else {
            foto.textContent = "Foto";
        }

        var info = document.createElement("div");
        info.className = "item-info";

        var titulo = document.createElement("h3");
        titulo.textContent = item.nome;
        info.appendChild(titulo);

        if (item.tamanho) {
            var tamanho = document.createElement("p");
            tamanho.className = "item-tamanho";
            tamanho.textContent = "Tamanho: " + item.tamanho;
            info.appendChild(tamanho);
        }

        if (item.qtd > 1) {
            var unitario = document.createElement("p");
            unitario.className = "item-tamanho";
            unitario.textContent = formatar(item.preco) + " cada";
            info.appendChild(unitario);
        }

        var preco = document.createElement("p");
        preco.className = "item-preco";
        preco.textContent = formatar(item.preco * item.qtd);
        info.appendChild(preco);

        var grupo = document.createElement("div");
        grupo.className = "item-quantidade";
        grupo.setAttribute("role", "group");
        grupo.setAttribute("aria-label", "Quantidade");

        var menos = criarBotao("\u2212", "menos", "Diminuir quantidade");
        menos.disabled = item.qtd <= 1;
        var qtd = document.createElement("span");
        qtd.textContent = item.qtd;
        var mais = criarBotao("+", "mais", "Aumentar quantidade");
        mais.disabled = item.qtd >= MAXIMO;
        grupo.appendChild(menos);
        grupo.appendChild(qtd);
        grupo.appendChild(mais);

        var remover = document.createElement("button");
        remover.type = "button";
        remover.className = "item-remover";
        remover.dataset.acao = "remover";
        remover.setAttribute("aria-label", "Remover " + item.nome + " do carrinho");
        remover.innerHTML = ICONE_LIXEIRA;

        artigo.appendChild(foto);
        artigo.appendChild(info);
        artigo.appendChild(grupo);
        artigo.appendChild(remover);
        return artigo;
    }

    function renderizar() {
        var lista = document.getElementById("carrinho-itens");
        if (!lista) return; // não é a página do carrinho

        var layout = document.getElementById("carrinho-layout");
        var vazio = document.getElementById("carrinho-vazio");
        var resumo = document.getElementById("resumo");
        var itens = ler();
        var temItens = itens.length > 0;

        Array.prototype.forEach.call(lista.querySelectorAll(".item-carrinho"), function (el) {
            el.remove();
        });

        if (vazio) vazio.hidden = temItens;
        if (resumo) resumo.hidden = !temItens;
        if (layout) layout.classList.toggle("vazio", !temItens);

        var subtotal = 0;
        itens.forEach(function (item) {
            subtotal += item.preco * item.qtd;
            lista.appendChild(criarItem(item));
        });

        var elSubtotal = document.getElementById("resumo-subtotal");
        var elTotal = document.getElementById("resumo-total");
        if (elSubtotal) elSubtotal.textContent = formatar(subtotal);
        if (elTotal) elTotal.textContent = formatar(subtotal);
    }

    function aoClicarNaLista(e) {
        var botao = e.target.closest("[data-acao]");
        if (!botao || botao.disabled) return;

        var linha = botao.closest(".item-carrinho");
        if (!linha) return;

        var id = linha.dataset.id;
        var acao = botao.dataset.acao;
        var itens = ler();
        var item = itens.filter(function (i) { return i.id === id; })[0];
        if (!item) return;

        if (acao === "mais") item.qtd = Math.min(item.qtd + 1, MAXIMO);
        if (acao === "menos") item.qtd = Math.max(item.qtd - 1, 1);
        if (acao === "remover") {
            itens = itens.filter(function (i) { return i.id !== id; });
        }

        salvar(itens);
        atualizarContador();
        renderizar();

        // devolve o foco ao mesmo botão, para quem usa o teclado
        if (acao !== "remover") {
            var lista = document.getElementById("carrinho-itens");
            Array.prototype.forEach.call(lista.querySelectorAll(".item-carrinho"), function (el) {
                if (el.dataset.id === id) {
                    var novo = el.querySelector('[data-acao="' + acao + '"]');
                    if (novo && !novo.disabled) novo.focus();
                }
            });
        }
    }

    /* ---------- Início ---------- */

    function iniciar() {
        atualizarContador();
        var lista = document.getElementById("carrinho-itens");
        if (lista) {
            lista.addEventListener("click", aoClicarNaLista);
            renderizar();
        }
    }

    // mantém tudo igual se o carrinho mudar em outra aba
    window.addEventListener("storage", function (e) {
        if (e.key === CHAVE || e.key === null) {
            atualizarContador();
            renderizar();
        }
    });

    window.Carrinho = { adicionar: adicionar, ler: ler };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", iniciar);
    } else {
        iniciar();
    }
})();
