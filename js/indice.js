/* --- navegación: el orden de la página y las flechas de saltar sección --- */

/* Una sección está hecha cuando su formulario ya está guardado, o sea cuando
   tiene resumen. Las que no piden nada no cuentan. */
function seccionHecha(id) {
  /* «Más detalles» va pegada a «Confirmar»: cuando Confirmar ya está hecha, las
     dos bajan juntas; si no, se queda justo debajo de ella. */
  if (id === 'mas-detalles') return seccionHecha('confirmar');

  for (var i = 0; i < BLOQUES.length; i++) {
    if (BLOQUES[i].id === id) return !!BLOQUES[i].resumen();
  }
  return false;
}

/* --- el orden de la página --- */

/* Los `id` de las secciones que están puestas, en el orden en que están **hoy**
   en la página. Las flechas van por aquí y no por `SECCIONES`: lo
   hecho se baja al final, así que esa constante es el orden de partida y el DOM
   el de ahora. */
function seccionesPuestas() {
  var contenido = document.getElementById('contenido');
  var ids = [];
  if (!contenido) return ids;

  var secciones = contenido.getElementsByTagName('section');
  for (var i = 0; i < secciones.length; i++) {
    if (!secciones[i].hidden && secciones[i].id) { ids.push(secciones[i].id); }
  }
  return ids;
}

/* La sección que ocupa el borde de arriba de la pantalla: la primera cuyo
   final todavía no ha pasado. */
function seccionAlFrente() {
  var contenido = document.getElementById('contenido');
  if (!contenido) return null;

  var secciones = contenido.getElementsByTagName('section');
  for (var i = 0; i < secciones.length; i++) {
    if (secciones[i].hidden) continue;
    if (secciones[i].getBoundingClientRect().bottom > 1) return secciones[i];
  }
  return null;
}

/* Mover la página sin deslizar. El `scroll-behavior: smooth` de la hoja está
   para los saltos que pide el invitado; esto es un reajuste, y deslizarlo se
   vería como un viaje que él no ha pedido. */
function desplazar(px) {
  if (!px) return;
  var raiz = document.documentElement;
  var comoEstaba = raiz.style.scrollBehavior;

  raiz.style.scrollBehavior = 'auto';
  window.scrollTo(0, (window.pageYOffset || raiz.scrollTop || 0) + px);
  raiz.style.scrollBehavior = comoEstaba;
}

/* ¿Están ya las secciones en este orden? Mover nodo por nodo para dejarlo todo
   como estaba le cuesta al navegador la maqueta entera. */
function mismoOrden(contenido, orden) {
  var secciones = contenido.getElementsByTagName('section');
  if (secciones.length !== orden.length) return false;
  for (var i = 0; i < orden.length; i++) {
    if (secciones[i] !== orden[i]) return false;
  }
  return true;
}

/* Lo hecho, al final de la página. Así la invitación se lee como una lista de
   recados: arriba lo que todavía nos tiene que decir, abajo lo que ya está
   guardado. Dentro de cada montón manda el orden de `SECCIONES`, así que nada
   se cruza con nada.

   Lo llama montarIndice(), que es lo que corre cada vez que algo se guarda o se
   esconde: la página y las flechas se reordenan a la vez y nunca dicen cosas
   distintas. */
function ordenarSecciones() {
  var contenido = document.getElementById('contenido');
  if (!contenido) return;

  var pendientes = [];
  var hechas = [];
  for (var i = 0; i < SECCIONES.length; i++) {
    var sec = document.getElementById(SECCIONES[i].id);
    if (!sec || sec.parentNode !== contenido) continue;
    if (seccionHecha(SECCIONES[i].id)) { hechas.push(sec); } else { pendientes.push(sec); }
  }

  var orden = pendientes.concat(hechas);

  /* Una sección que no está en SECCIONES (por ejemplo, si la hoja trae una
     lista vieja) se queda junto a la que tenía delante en la página. Si no, se
     quedaría en su sitio mientras las demás se mueven, y saldría por encima. */
  var hijos = contenido.children;
  for (var k = 0; k < hijos.length; k++) {
    var suelta = hijos[k];
    if (suelta.tagName !== 'SECTION' || orden.indexOf(suelta) >= 0) continue;
    var anterior = k > 0 ? orden.indexOf(hijos[k - 1]) : -1;
    orden.splice(anterior + 1, 0, suelta);
  }

  if (mismoOrden(contenido, orden)) return;

  /* Antes de tocar nada: qué sección tiene delante el invitado y a qué altura,
     y dónde tiene el foco. Reinsertar un nodo se lleva por delante el foco que
     hubiera dentro —y el que acaba de guardar lo tiene en su botón de enviar—,
     así que se lo devolvemos en cuanto está en su sitio. */
  var suya = seccionAlFrente();
  var altura = suya ? suya.getBoundingClientRect().top : 0;
  var foco = document.activeElement;

  for (var j = 0; j < orden.length; j++) { contenido.appendChild(orden[j]); }
  /* El pie vacío siempre va al final, después de las secciones que se acaban de mover. */
  var pie = contenido.getElementsByClassName('pie-pagina')[0];
  if (pie) { contenido.appendChild(pie); }

  if (foco && foco.focus && contenido.contains(foco)) {
    // El objeto no lo entiende el navegador viejo, que se limita a ignorarlo;
    // el reajuste de debajo le corrige el salto de todos modos.
    foco.focus({ preventScroll: true });
  }

  /* Y la sección que tenía delante, delante: la seguimos hasta su nuevo sitio
     en vez de dejar que se le cuele otra por debajo. Lo que acaba de bajar al
     final es casi siempre la suya —se reordena justo al guardar su formulario,
     o al apuntar una canción con la playlist abierta—, y sacarle la pantalla
     de debajo en ese momento es quitarle de delante lo que estaba mirando. La
     página no da ningún salto. */
  if (suya) { desplazar(suya.getBoundingClientRect().top - altura); }
}

/* --- las flechas --- */

var vigiaAlto = null;   // avisa de que la página ha cambiado de alto

/* Se llama al pintar y cada vez que cambia el juego de secciones a la vista,
   así que empieza soltando lo que dejó la vez anterior. */
function montarIndice() {
  ordenarSecciones();

  var presentes = seccionesPuestas();

  window.onscroll = null;
  window.onresize = null;

  /* Con una sola sección las flechas sobran: no hay adónde saltar. */
  if (presentes.length < 2) {
    document.getElementById('navegacion').innerHTML = '';
    return;
  }

  document.getElementById('navegacion').innerHTML =
    '<nav class="pasos" aria-label="Saltar de sección">' +
      '<button type="button" class="paso" id="paso-atras" aria-label="Sección anterior">' +
        '<svg viewBox="0 0 16 12" aria-hidden="true">' +
          '<path d="M2 8.5 L8 3.5 L14 8.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>' +
      '</button>' +
      '<button type="button" class="paso" id="paso-siguiente" aria-label="Sección siguiente">' +
        '<svg viewBox="0 0 16 12" aria-hidden="true">' +
          '<path d="M2 3.5 L8 8.5 L14 3.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>' +
      '</button>' +
    '</nav>';

  var atras = document.getElementById('paso-atras');
  var siguiente = document.getElementById('paso-siguiente');

  /* Una sección a menos de esto del borde de arriba cuenta como puesta: así el
     toque siguiente no se gasta en colocarla unos píxeles. */
  var HOLGURA = 80;

  function arriba(id) { return document.getElementById(id).getBoundingClientRect().top; }
  function altura() { return window.pageYOffset || document.documentElement.scrollTop || 0; }
  function tope() { return document.documentElement.scrollHeight - window.innerHeight; }

  /* Se salta a la primera sección que empieza más abajo, o a la última que
     empieza más arriba, en el orden en que están puestas hoy. Se mira dónde
     empieza cada una y no cuál «manda» en la pantalla porque las hay más bajas
     que una pantalla («Confirmar») y entonces se ven dos a la vez. Si no queda
     ninguna por ese lado, al final o al principio de la página. Deslizar es
     cosa de `scroll-behavior: smooth` (y no desliza para quien haya pedido
     menos movimiento). */
  atras.onclick = function () {
    for (var i = presentes.length - 1; i >= 0; i--) {
      if (arriba(presentes[i]) < -HOLGURA) {
        document.getElementById(presentes[i]).scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  };
  siguiente.onclick = function () {
    for (var i = 0; i < presentes.length; i++) {
      if (arriba(presentes[i]) > HOLGURA) {
        document.getElementById(presentes[i]).scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, tope());
  };

  /* Cada flecha se apaga solo cuando por su lado ya no queda página. */
  function repasar() {
    atras.disabled = altura() < 8;
    siguiente.disabled = altura() > tope() - 8;
  }

  // Al girar la pantalla cambia el alto de la página.
  window.onresize = repasar;

  // Y al desplegar o plegar un formulario, sin que haya scroll de por medio.
  if (vigiaAlto) { vigiaAlto.disconnect(); }
  if (window.ResizeObserver) {
    vigiaAlto = new ResizeObserver(repasar);
    vigiaAlto.observe(document.getElementById('contenido'));
  }

  /* Medir la página en cada evento de scroll sale caro: el navegador
     dispara muchos más scrolls que fotogramas pinta. Con el pestillo medimos
     una sola vez por fotograma. */
  var pendiente = false;
  var porFotograma = window.requestAnimationFrame
    ? function (f) { return window.requestAnimationFrame(f); }
    : function (f) { return setTimeout(f, 16); };

  window.onscroll = function () {
    if (pendiente) return;
    pendiente = true;
    porFotograma(function () { pendiente = false; repasar(); });
  };
  repasar();
}
