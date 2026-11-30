/* Formulários de login e registro da Vulkano Store
   - Valida os campos e mostra mensagens de erro
   - Botão de mostrar/ocultar senha
   ATENÇÃO: este arquivo NÃO cria contas nem confere senhas de verdade.
   Um site só com HTML não faz isso. Veja o ponto marcado com "AQUI" abaixo. */
(function () {
  "use strict";

  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function mostrarErro(input, mensagem) {
    var erro = document.getElementById(input.id + "-erro");
    if (erro) erro.textContent = mensagem;
    input.setAttribute("aria-invalid", mensagem ? "true" : "false");
  }

  function validar(form) {
    var registro = form.dataset.tipo === "registro";
    var primeiroComErro = null;

    function checar(input, mensagem) {
      if (!input) return;
      mostrarErro(input, mensagem);
      if (mensagem && !primeiroComErro) primeiroComErro = input;
    }

    var nome = form.elements.nome;
    if (nome) {
      checar(nome, nome.value.trim().length < 2 ? "Digite seu nome completo." : "");
    }

    var email = form.elements.email;
    checar(email, EMAIL.test(email.value.trim()) ? "" : "Digite um e-mail válido.");

    var senha = form.elements.senha;
    if (registro) {
      checar(senha, senha.value.length < 8 ? "A senha precisa ter pelo menos 8 caracteres." : "");
    } else {
      checar(senha, senha.value ? "" : "Digite a sua senha.");
    }

    var confirmar = form.elements.confirmar;
    if (confirmar) {
      checar(confirmar, confirmar.value === senha.value ? "" : "As senhas não são iguais.");
    }

    var termos = form.elements.termos;
    if (termos) {
      checar(termos, termos.checked ? "" : "Para continuar, aceite os termos.");
    }

    return primeiroComErro;
  }

  function configurarFormulario(form) {
    var status = document.getElementById("form-status");

    // limpa o erro de um campo assim que a pessoa volta a digitar
    form.addEventListener("input", function (e) {
      if (e.target && e.target.id) mostrarErro(e.target, "");
    });
    form.addEventListener("change", function (e) {
      if (e.target && e.target.type === "checkbox") mostrarErro(e.target, "");
    });

    form.addEventListener("submit", function (e) {
      // impede o envio padrão (que levaria os dados, inclusive a senha, para a URL ou outra página)
      e.preventDefault();
      if (status) status.textContent = "";

      var invalido = validar(form);
      if (invalido) {
        invalido.focus();
        return;
      }

      /* AQUI entra a conexão com o serviço de login/cadastro
         (por exemplo, Firebase, Supabase ou a plataforma da loja).
         Quando ela existir, envie form.elements.email.value e
         form.elements.senha.value para o serviço e trate a resposta.
         Nunca guarde senhas em localStorage nem no código do site. */
      if (status) status.textContent = form.dataset.aviso || "";
    });
  }

  function configurarVerSenha() {
    Array.prototype.forEach.call(document.querySelectorAll(".ver-senha"), function (botao) {
      botao.addEventListener("click", function () {
        var campo = botao.parentElement.querySelector("input");
        if (!campo) return;
        var mostrar = campo.type === "password";
        campo.type = mostrar ? "text" : "password";
        botao.setAttribute("aria-pressed", mostrar ? "true" : "false");
        botao.setAttribute("aria-label", mostrar ? "Ocultar senha" : "Mostrar senha");
      });
    });
  }

  function iniciar() {
    Array.prototype.forEach.call(document.querySelectorAll("form[data-tipo]"), configurarFormulario);
    configurarVerSenha();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();
