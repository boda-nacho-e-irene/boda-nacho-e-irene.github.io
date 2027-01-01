/* --- postboda: quién se queda --- */

function elegirPostboda(valor) {
  postboda = valor;
  marcarOpcion('postboda', 'postboda', valor);
  document.getElementById('enviar-postboda').disabled = false;
}

function enviarPostboda() {
  if (!postboda) return;
  enviarBloque('postboda', { token: token, postboda: postboda === 'si' }, ['postboda'],
               postboda === 'si' ? t('postboda_guardado_si') : t('postboda_guardado_no'));
}

function seccionPostboda() {
  return '<div class="tras" id="postboda">' +
           subtituloConIcono(t('titulo_postboda'), '<path d="M5 4h14l-7 8zM12 12v8M8 20h8"/>') +
           bloque('postboda',
             '<p class="ayuda">' + escapar(t('postboda_intro')) + '</p>' +
             preguntaOpciones('postboda', t('postboda_pregunta'), [
               { v: 'si', texto: t('postboda_si') },
               { v: 'no', texto: t('postboda_no') }
             ]) +
             '<button type="button" class="enviar" id="enviar-postboda" disabled>' +
               escapar(t('postboda_enviar')) + '</button>'
           ) +
         '</div>';
}
