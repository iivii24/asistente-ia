// ── Estado
let apiKey = null;
let historial = [];
let mensajesEl;
let inputEl;
let btnEnviar;

const systemPrompt = `Eres un asistente personal inteligente, cercano y amigable. 
Tu objetivo es ayudar al usuario con cualquier pregunta o tarea que tenga.
Responde siempre en español, de forma clara y concisa.
Usa un tono cercano, como si fueras un amigo inteligente.
Si el usuario necesita organizar tareas, tomar decisiones o necesita motivación, ayúdale de forma práctica y directa.`

// ── Elementos del DOM


// ── Iniciar app pidiendo la API key
function iniciar() {
  const modal = document.createElement('div');
  modal.id = 'modal-key';
  modal.innerHTML = `
    <div id="modal-inner">
      <h2>Bienvenido 👋</h2>
      <p>Introduce tu API key de Anthropic para empezar</p>
      <input type="password" id="input-key" placeholder="sk-ant-..."/>
      <button id="btn-key">Empezar</button>
    </div>
  `
  document.body.appendChild(modal);

  document.getElementById('btn-key').addEventListener('click', () => {
    const key = document.getElementById('input-key').value.trim();
    if (!key.startsWith('sk-ant-')) {
      alert('API key no válida, debe empezar por sk-ant-');
      return;
    }
    apiKey = key;
    modal.remove();

    mensajesEl = document.getElementById('mensajes');
    inputEl = document.getElementById('input');
    btnEnviar  = document.getElementById('btn-enviar');

    // Asignar eventos
    btnEnviar.addEventListener('click', enviarMensaje)
    inputEl.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        enviarMensaje()
      }
    })
    inputEl.addEventListener('input', () => {
      inputEl.style.height = 'auto'
      inputEl.style.height = inputEl.scrollHeight + 'px'
    })

    añadirMensaje('assistant', '¡Hola! Soy tu asistente personal. ¿En qué puedo ayudarte hoy?');
  })
}

function parsearMarkdown(texto) {
    return texto
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')  // negrita
      .replace(/\*(.*?)\*/g, '<em>$1</em>')               // cursiva
      .replace(/`(.*?)`/g, '<code>$1</code>')             // código inline
      .replace(/\n/g, '<br>')                             // saltos de línea
}

// ── Añadir mensaje al chat
function añadirMensaje(rol, texto) {
  const div = document.createElement('div');
  div.classList.add('mensaje', rol);
  div.innerHTML = `<div class="burbuja">${parsearMarkdown(texto)}</div>`;
  mensajesEl.appendChild(div);
  mensajesEl.scrollTop = mensajesEl.scrollHeight;
}

// ── Indicador de escritura
function mostrarEscribiendo() {
  const div = document.createElement('div');
  div.classList.add('mensaje', 'assistant');
  div.id = 'escribiendo';
  div.innerHTML = `<div class="burbuja escribiendo"><span></span><span></span><span></span></div>`;
  mensajesEl.appendChild(div);
  mensajesEl.scrollTop = mensajesEl.scrollHeight;
}

function ocultarEscribiendo() {
  const el = document.getElementById('escribiendo');
  if (el) el.remove();
}

// ── Enviar mensaje a Claude
async function enviarMensaje() {
  const texto = inputEl.value.trim();
  if (!texto) return;

  // Mostrar mensaje del usuario
  añadirMensaje('user', texto);
  historial.push({ role: 'user', content: texto });
  inputEl.value = '';
  btnEnviar.disabled = true;
  mostrarEscribiendo();

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1024,
        system: systemPrompt,
        messages: historial
      })
    })

    const data = await response.json();
    console.log('Respuesta API', data);
    const respuesta = data.content[0].text;

    // Guardar en historial y mostrar
    historial.push({ role: 'assistant', content: respuesta });
    ocultarEscribiendo();
    añadirMensaje('assistant', respuesta);

  } catch (error) {
    ocultarEscribiendo();
    añadirMensaje('assistant', 'Ha ocurrido un error. Comprueba tu API key e inténtalo de nuevo.');
    console.error(error);
  }

  btnEnviar.disabled = false;
}

// ── Arrancar
iniciar()