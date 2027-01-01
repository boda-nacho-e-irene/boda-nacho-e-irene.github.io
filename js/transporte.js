/* --- transporte --- */

/* Tres preguntas: si cuenta con el autobús, en qué parada y para qué trayectos.
   Las dos últimas solo salen si ha dicho que sí.

   En la hoja no van tres respuestas sino dos celdas, `ida` y `vuelta`, cada una
   con la parada o con «No». Así cada columna es la lista de un autobús y basta
   con contar cuántas veces sale cada parada. */

/* Lo que se guarda cuando el invitado no coge ese autobús: así la celda de la
   hoja distingue «no lo coge» de «todavía no ha contestado». */
var SIN_TRAMO = 'No';

/* Un grupo de opciones de las que se elige una. Lo usa también la postboda. */
function preguntaOpciones(pregunta, rotulo, opciones) {
  var html = '';
  for (var i = 0; i < opciones.length; i++) {
    html += '<button type="button" class="chip" data-p="' + pregunta + '" data-v="' + escapar(opciones[i].v) + '" aria-pressed="false">' +
            escapar(opciones[i].texto) + '</button>';
  }
  return '<fieldset>' +
           '<legend>' + escapar(rotulo) + '</legend>' +
           '<div class="chips">' + html + '</div>' +
         '</fieldset>';
}

/* Deja marcada, en el bloque `id`, la opción elegida de una pregunta. */
function marcarOpcion(id, pregunta, valor) {
  var b = document.getElementById(id).getElementsByTagName('button');
  for (var i = 0; i < b.length; i++) {
    if (b[i].getAttribute('data-p') === pregunta) {
      b[i].setAttribute('aria-pressed', b[i].getAttribute('data-v') === valor ? 'true' : 'false');
    }
  }
}

/* Un clic en una opción solo la marca. Se manda con su botón, como el resto: lo
   enviado puede ser lo último que faltaba y cerrar el formulario, y un toque
   equivocado no puede dejarlo así sin remedio. */
function elegirBus(pregunta, valor) {
  bus[pregunta] = valor;
  pintarBus();
}

function pintarBus() {
  marcarOpcion('transporte', 'quiere', bus.quiere);
  marcarOpcion('transporte', 'parada', bus.parada);
  marcarOpcion('transporte', 'trayectos', bus.trayectos);
  document.getElementById('bus-detalles').hidden = bus.quiere !== 'si';
  document.getElementById('enviar-transporte').disabled = !busTramos();
}

/* Lo elegido, como va a la hoja: { ida, vuelta }. null si falta algo. */
function busTramos() {
  if (bus.quiere === 'no') return { ida: SIN_TRAMO, vuelta: SIN_TRAMO };
  if (bus.quiere !== 'si' || !bus.parada || !bus.trayectos) return null;
  return {
    ida:    bus.trayectos === 'vuelta' ? SIN_TRAMO : bus.parada,
    vuelta: bus.trayectos === 'ida'    ? SIN_TRAMO : bus.parada
  };
}

/* El camino contrario: lo que hay en la hoja, puesto en las tres preguntas. */
function restaurarBus(ida, vuelta) {
  if (!ida || !vuelta) return;
  var vaIda = ida !== SIN_TRAMO;
  var vaVuelta = vuelta !== SIN_TRAMO;
  bus.quiere = vaIda || vaVuelta ? 'si' : 'no';
  bus.parada = vaIda ? ida : vaVuelta ? vuelta : null;
  bus.trayectos = vaIda && vaVuelta ? 'ambas' : vaIda ? 'ida' : vaVuelta ? 'vuelta' : null;
  pintarBus();
}

function enviarTransporte() {
  var tramos = busTramos();
  if (!tramos) return;
  enviarBloque('transporte', { token: token, ida: tramos.ida, vuelta: tramos.vuelta },
               ['ida', 'vuelta'],
               bus.quiere === 'si' ? t('transporte_guardado') : t('bus_guardado_no'));
}

function seccionTransporte() {
  var paradas = [];
  for (var i = 0; i < PARADAS_BUS.length; i++) {
    paradas.push({ v: PARADAS_BUS[i], texto: PARADAS_BUS[i] });
  }

  return '<div class="tras" id="transporte">' +
           subtituloConIcono(t('titulo_transporte'), '<rect x="5" y="3" width="14" height="14" rx="2"/><path d="M5 11h14M9 17l-2 4M15 17l2 4"/><circle cx="9" cy="13.5" r=".6"/><circle cx="15" cy="13.5" r=".6"/>') +
           bloque('transporte',
             '<p class="ayuda">' + escapar(t('bus_intro_1')) + ' <strong>' +
               escapar(t('bus_intro_destacado')) + '</strong> ' + escapar(t('bus_intro_2')) + '</p>' +
             preguntaOpciones('quiere', t('bus_pregunta'), [
               { v: 'si', texto: t('opcion_si') },
               { v: 'no', texto: t('opcion_no') }
             ]) +
             '<div id="bus-detalles" hidden>' +
               preguntaOpciones('parada', t('bus_parada'), paradas) +
               preguntaOpciones('trayectos', t('bus_trayectos'), [
                 { v: 'ida',    texto: t('bus_ida') },
                 { v: 'vuelta', texto: t('bus_vuelta') },
                 { v: 'ambas',  texto: t('bus_ambas') }
               ]) +
             '</div>' +
             '<button type="button" class="enviar" id="enviar-transporte" disabled>' +
               escapar(t('transporte_guardar')) + '</button>'
           ) +
         '</div>';
}
