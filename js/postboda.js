/* --- postboda: quién se queda --- */

/* «Aún no lo sé» se guarda, pero no cierra el formulario: quien lo elige tiene
   que poder volver a decirnos sí o no (formularioCerrado_(), en clasp/Código.js). */

function elegirPostboda(valor) {
  postboda = valor;
  marcarOpcion('postboda', 'postboda', valor);
  document.getElementById('enviar-postboda').disabled = false;
}

function enviarPostboda() {
  if (!postboda) return;
  enviarBloque('postboda', { token: token, postboda: postboda }, ['postboda'],
               t('postboda_guardado_' + postboda));
}

function seccionPostboda() {
  return '<div class="tras" id="postboda">' +
           subtituloConIcono(t('titulo_postboda'), '<path d="M5 4h14l-7 8zM12 12v8M8 20h8"/>') +
           bloque('postboda',
             '<p class="ayuda">' + escapar(t('postboda_intro')) + '</p>' +
             preguntaOpciones('postboda', t('postboda_pregunta'), [
               { v: 'si', texto: t('postboda_si') },
               { v: 'no', texto: t('postboda_no') },
               { v: 'nose', texto: t('postboda_nose') }
             ]) +
             '<button type="button" class="enviar" id="enviar-postboda" disabled>' +
               escapar(t('postboda_enviar')) + '</button>'
           ) +
         '</div>';
}
