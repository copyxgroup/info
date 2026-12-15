(function () {
  var PIXEL_ID = "989448883965506";
  var FUNNEL = "WL_BR";
  var CHECKOUT_STEP_KEY = "29_checkout";
  var CHECKOUT_VALUE = 37;
  var CHECKOUT_CURRENCY = "BRL";
  var CHECKOUT_NAME = "Segredo da Insulina";
  var CHECKOUT_CONTENT_ID = "segredo-da-insulina";

  // Base code do Meta Pixel
  !function (f, b, e, v, n, t, s) {
    if (f.fbq) return;
    n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = !0;
    n.version = "2.0";
    n.queue = [];
    t = b.createElement(e);
    t.async = !0;
    t.src = v;
    s = b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t, s);
  }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");

  window.fbq("init", PIXEL_ID);

  var BOT_RE = /facebookexternalhit|facebookcatalog|facebot|meta-external|googlebot|google-inspectiontool|adsbot-google|mediapartners-google|bingbot|yandexbot|duckduckbot|baiduspider|tiktokbot|bytespider|bytedance|twitterbot|linkedinbot|pinterest|whatsapp|telegrambot|slackbot|discordbot|lighthouse|gtmetrix|pagespeed|pingdom|uptimerobot|headlesschrome|phantomjs|puppeteer|playwright|selenium|crawler|spider|bot\/|http-client|curl\/|wget\/|adsbot|adbot|pixelbot|adstxt/i;
  function isBot() {
    return typeof navigator === "undefined" || navigator.webdriver || BOT_RE.test(navigator.userAgent || "");
  }
  window.fbIsBot = isBot;

  // Nome legível de cada etapa do quiz (01 a 28). O quiz envia ao Supabase
  // apenas "NN_etapa"/"NN_oferta"; aqui traduzimos o número para um nome útil
  // nos relatórios do Facebook.
  var STEP_NAMES = {
    1: "entrada",
    2: "idade",
    3: "tipo_corpo",
    4: "areas_corpo",
    5: "conteudo",
    6: "medicacao_custo",
    7: "nome",
    8: "impacto_peso",
    9: "tentativas",
    10: "dificuldade",
    11: "obstaculos",
    12: "medicacao",
    13: "objetivos",
    14: "inchaco",
    15: "metodo",
    16: "peso_atual",
    17: "altura",
    18: "peso_alvo",
    19: "rotina",
    20: "sono",
    21: "meta",
    22: "compromisso",
    23: "resultado_desejado",
    24: "analise",
    25: "resultado",
    26: "depoimentos",
    27: "resumo",
    28: "oferta"
  };

  var lastStepNumber = 0;
  var checkoutSent = false;

  function track(name, params) {
    try {
      // "track" envia apenas um PageView por carregamento (o pixel deduplica).
      // trackSingle garante um PageView por etapa.
      if (name === "PageView") {
        window.fbq("trackSingle", PIXEL_ID, name, params || {});
      } else {
        window.fbq("track", name, params || {});
      }
    } catch (e) { /* pixel bloqueado: não quebra o quiz */ }
  }

  function pad(number) {
    return number < 10 ? "0" + number : String(number);
  }

  function stepTitle() {
    try {
      var heading = document.querySelector("h1, h2");
      return heading ? heading.innerText.replace(/\s+/g, " ").trim().slice(0, 120) : "";
    } catch (e) { return ""; }
  }

  function fireInitiateCheckout() {
    if (checkoutSent) return;
    checkoutSent = true;
    track("InitiateCheckout", {
      value: CHECKOUT_VALUE,
      currency: CHECKOUT_CURRENCY,
      content_name: CHECKOUT_NAME,
      content_type: "product",
      content_ids: [CHECKOUT_CONTENT_ID],
      num_items: 1
    });
  }

  // Cada etapa gera um PageView (com o parâmetro step) e um evento
  // personalizado próprio, QuizEtapa01 ... QuizEtapa28, para servir de
  // conversão personalizada no Gerenciador de Eventos.
  function fireStep(stepNumber) {
    var name = STEP_NAMES[stepNumber];
    if (!name) return;
    var params = {
      step: name,
      step_number: stepNumber,
      step_key: pad(stepNumber) + "_" + (stepNumber === 1 ? "inicio" : stepNumber === 28 ? "oferta" : "etapa"),
      step_title: stepTitle(),
      funnel: FUNNEL
    };
    track("PageView", params);
    track("QuizEtapa" + pad(stepNumber), params);
  }

  // O quiz não expõe os passos em uma API pública: ele registra cada tela
  // com um POST em quiz_tracking. Interceptamos o fetch para saber a etapa
  // atual sem alterar o bundle compilado.
  var originalFetch = window.fetch;
  if (typeof originalFetch === "function") {
    window.fetch = function (input, init) {
      try {
        var url = typeof input === "string" ? input : (input && input.url) || "";
        if (url.indexOf("quiz_tracking") !== -1 && init && init.body) {
          var payload = JSON.parse(init.body);
          handleStepKey(payload.step_key);
        }
      } catch (e) { /* payload inesperado: segue o fluxo normal */ }
      return originalFetch.apply(this, arguments);
    };
  }

  function handleStepKey(stepKey) {
    if (!stepKey) return;
    if (stepKey === CHECKOUT_STEP_KEY) {
      fireInitiateCheckout();
      return;
    }
    var number = parseInt(stepKey, 10);
    if (!number || number === lastStepNumber) return;
    lastStepNumber = number;
    fireStep(number);
  }

  // Rede de segurança: dispara o InitiateCheckout no clique do botão que leva
  // ao checkout da Cakto, antes da navegação, mesmo que o registro interno
  // falhe. A trava garante um único evento por sessão.
  document.addEventListener("click", function (event) {
    var target = event.target && event.target.closest ? event.target.closest("a[href]") : null;
    if (!target) return;
    var href = target.getAttribute("href") || "";
    if (/cakto\.com\.br|pay\.cakto/i.test(href)) fireInitiateCheckout();
  }, true);
})();
