'use strict';
// Gemini: chat de texto y voz (la llamada de red la hace el proceso principal)
const Gemini = (() => {
  const MODELO = 'gemini-flash-latest';
  let idioma = 'español';
  const sistema = () => 'Eres un asistente integrado en una app de gestión de clase de un instituto. Responde siempre en ' + idioma + ', de forma clara y breve, salvo que te pidan otra cosa.';
  const MODELO_TTS = 'gemini-3.8-flash-lite-tts';
  const TTS_RESPALDO = ['gemini-3.8-flash-tts', 'gemini-3.1-flash-tts-preview'];
  const VOCES = ['Kore', 'Puck', 'Zephyr', 'Charon', 'Aoede', 'Fenrir'];
  const URL_INTERACCIONES = 'https://generativelanguage.googleapis.com/v1beta/interactions';
  const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
  const error = (msg, codigo) => Object.assign(new Error(msg), { codigo });

  async function post(modelo, clave, cuerpo, url) {
    url = url || 'https://generativelanguage.googleapis.com/v1beta/models/' + modelo + ':generateContent';
    for (let i = 0; i < 3; i++) {
      const r = await window.api.geminiPost(url, clave, cuerpo);
      if (r.ok) return r.json;
      if (r.red) throw error('No se pudo conectar con Gemini. Revisa tu conexión a internet.');
      const sat = [500, 502, 503, 504].includes(r.status);
      if (sat && i < 2) { await esperar(3000 * (i + 1)); continue; }
      const det = (r.json && r.json.error && r.json.error.message) || 'error ' + r.status;
      if ([400, 401, 403].includes(r.status) && /key/i.test(det)) throw error('La clave de API no es válida.');
      if (r.status === 404) throw error('El modelo «' + modelo + '» no existe.', 'noexiste');
      if (r.status === 429) throw error('Has superado el límite de uso de la API (modelo ' + modelo + '). Espera un poco o revisa tu cupo en aistudio.google.com.', 'limite');
      if (sat) throw error('Gemini está saturado ahora mismo (error ' + r.status + '). Es algo temporal: espera un minuto y vuelve a intentarlo.');
      throw error('Error ' + r.status + ' de Gemini: ' + det);
    }
    throw error('Gemini no respondió.');
  }

  async function generar(clave, historial, modelo) {
    const datos = await post(modelo || MODELO, clave, { systemInstruction: { parts: [{ text: sistema() }] }, contents: historial });
    let texto = '';
    try { texto = datos.candidates[0].content.parts.map((p) => p.text || '').join('').trim(); } catch (e) { /* vacío */ }
    if (!texto) {
      const motivo = datos.promptFeedback && datos.promptFeedback.blockReason;
      throw error('Gemini no devolvió respuesta' + (motivo ? ' (' + motivo + ').' : '.'));
    }
    return texto;
  }

  const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

  async function ttsUnModelo(clave, modelo, voz, texto) {
    if (modelo.includes('preview')) {
      const d = await post(modelo, clave, {
        contents: [{ parts: [{ text: 'Di en ' + idioma + ', con tono natural y amable: ' + texto }] }],
        generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voz } } } }
      });
      try {
        for (const p of d.candidates[0].content.parts) {
          const b = p.inlineData || p.inline_data || {};
          if (b.data) {
            const mt = /rate=(\d+)/.exec(b.mimeType || '');
            return { pcm: b64(b.data), freq: mt ? +mt[1] : 24000 };
          }
        }
      } catch (e) { /* sin audio */ }
      throw error('Gemini no devolvió audio.');
    }
    const d = await post(modelo, clave, {
      model: modelo,
      input: [{ type: 'user_input', content: [{ type: 'text', text: texto, annotations: [{ type: 'speech_metadata', style: 'natural, clear and friendly' }] }] }],
      response_format: { type: 'audio', mime_type: 'audio/l16', sample_rate: 24000 },
      generation_config: { speech_config: [{ voice: voz }] }
    }, URL_INTERACCIONES);
    let audio = null;
    for (const paso of d.steps || []) {
      if (paso.type === 'model_output') for (const bl of paso.content || []) if (bl.type === 'audio' && bl.data) audio = bl.data;
    }
    if (!audio) throw error('Gemini no devolvió audio.');
    return { pcm: b64(audio), freq: 24000 };
  }

  async function tts(clave, voz, texto, modelo) {
    let ultimo = null;
    for (const m of [...new Set([modelo || MODELO_TTS, ...TTS_RESPALDO])]) {
      try { return await ttsUnModelo(clave, m, voz, texto); }
      catch (e) { if (e.codigo !== 'noexiste' && e.codigo !== 'limite') throw e; ultimo = e; }
    }
    throw ultimo;
  }

  return { MODELO, VOCES, generar, tts, setIdioma: (n) => { idioma = n || 'español'; } };
})();

// Nemotron (NVIDIA): chat de texto. La llamada la hace el proceso principal de Electron.
const Nemotron = (() => {
  const MODELO = 'nvidia/nemotron-3.5-super-vl-120b-a12b';
  const leerClave = () => localStorage.getItem('gc_nvidia') || '';
  const guardarClave = (c) => localStorage.setItem('gc_nvidia', c);

  async function generar(historial) {
    if (!window.nemo) throw new Error('Nemotron solo funciona en la app instalada (Electron).');
    const messages = [{ role: 'system', content: 'Eres un asistente de una app de gestión de clase. Responde de forma clara y breve, en el idioma del usuario.' },
      ...historial.map((m) => ({ role: m.role === 'model' ? 'assistant' : 'user', content: m.parts.map((p) => p.text).join('') }))];
    const r = await window.nemo.post(leerClave(), { model: MODELO, messages, max_tokens: 1024, chat_template_kwargs: { enable_thinking: false } });
    if (r.red) throw new Error('No se pudo conectar con NVIDIA. Revisa tu conexión a internet.');
    if (r.status === 401 || r.status === 403) throw new Error('La clave de NVIDIA no es válida.');
    if (r.status === 429) throw new Error('Has superado el límite de uso. Espera un poco.');
    if (!r.ok) throw new Error('Error ' + r.status + ' de NVIDIA.');
    const texto = ((r.json && r.json.choices && r.json.choices[0].message.content) || '').trim();
    if (!texto) throw new Error('Nemotron no devolvió respuesta.');
    return texto;
  }

  return { leerClave, guardarClave, generar };
})();
