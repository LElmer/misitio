/* Lógica común: rellena las plantillas con los datos de config.js */
(function () {
  "use strict";
  var c = Object.assign({}, window.CLIENTE);

  // Vista previa rápida sin editar archivos: ?nombre=Mi+Clinica&whatsapp=591...&color=%230a7c66
  var params = new URLSearchParams(location.search);
  ["nombre", "profesional", "whatsapp", "color"].forEach(function (k) {
    if (params.get(k)) c[k] = params.get(k).slice(0, 80);
  });

  function $$(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  function waLink(texto) {
    return "https://wa.me/" + String(c.whatsapp).replace(/\D/g, "") +
           "?text=" + encodeURIComponent(texto || c.mensaje);
  }

  function externo(a, url) {
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
  }

  // Textos: <span data-c="nombre"></span>
  $$("[data-c]").forEach(function (el) {
    var v = c[el.getAttribute("data-c")];
    if (v) el.textContent = v;
  });
  document.title = c.nombre + " | " + c.especialidad;

  if (c.color && window.CSS && CSS.supports("color", c.color)) {
    document.body.style.setProperty("--principal", c.color);
  }

  $$("[data-wa]").forEach(function (a) { externo(a, waLink(a.getAttribute("data-wa"))); });
  $$("[data-tel]").forEach(function (a) { a.href = "tel:" + c.telefono.replace(/[^\d+]/g, ""); });
  $$("[data-mapa]").forEach(function (a) {
    externo(a, c.mapa || "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(c.direccion));
  });

  ["instagram", "facebook"].forEach(function (red) {
    $$("[data-" + red + "]").forEach(function (a) {
      if (c[red]) externo(a, c[red]); else a.hidden = true;
    });
  });

  // Lista de servicios
  $$("[data-servicios]").forEach(function (cont) {
    var max = Number(cont.getAttribute("data-servicios")) || c.servicios.length;
    c.servicios.slice(0, max).forEach(function (s) {
      var item = document.createElement("article");
      item.className = "servicio";
      [["span", "icono", s.icono], ["h3", "", s.titulo], ["p", "", s.texto]].forEach(function (d) {
        var el = document.createElement(d[0]);
        if (d[1]) el.className = d[1];
        el.textContent = d[2];
        item.appendChild(el);
      });
      cont.appendChild(item);
    });
  });

  // Opciones del formulario
  $$("select[data-opciones]").forEach(function (sel) {
    c.servicios.forEach(function (s) { sel.add(new Option(s.titulo)); });
  });

  // Formulario de cita: arma el mensaje y abre WhatsApp (no necesita servidor)
  $$("form[data-cita]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = new FormData(form);
      var texto = "Hola, soy " + f.get("paciente") + ". Quisiera una cita para: " +
                  f.get("servicio") + ". Horario preferido: " + f.get("turno") + ".";
      window.open(waLink(texto), "_blank", "noopener");
    });
  });

  $$("[data-anio]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  $$("[data-demo]").forEach(function (el) { el.hidden = !c.demo; });

  // Conserva la vista previa al navegar entre la portada y las plantillas
  if (location.search) {
    $$("a[data-plantilla]").forEach(function (a) { a.href = a.getAttribute("href") + location.search; });
  }
})();
