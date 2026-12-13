'use strict';
// Si la app no está dentro de Electron (por ejemplo en el móvil), usa el navegador para guardar y para lo demás.
if (!window.api) {
  const leerJSON = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
  const guardarJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  window.api = {
    cargarDatos: async () => leerJSON('gc_datos', null),
    guardarDatos: async (d) => guardarJSON('gc_datos', d),
    cargarGemini: async () => leerJSON('gc_gemini', {}),
    guardarGemini: async (c) => guardarJSON('gc_gemini', c),
    geminiPost: async (url, clave, cuerpo) => {
      try {
        if (new URL(url).hostname !== 'generativelanguage.googleapis.com') throw new Error('url');
        const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': clave }, body: JSON.stringify(cuerpo) });
        let json = null;
        try { json = await r.json(); } catch (e) { /* sin cuerpo */ }
        return { ok: r.ok, status: r.status, json };
      } catch (e) { return { ok: false, status: 0, json: null, red: true }; }
    },
    version: async () => window.APP_VERSION || 'web',
    pantallaCompleta: async () => {
      try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch (e) { /* no disponible */ }
    },
    copiaGuardar: async (texto) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([texto], { type: 'application/json' }));
      a.download = 'copia-gestion-clase.json';
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      return true;
    },
    copiaCargar: () => new Promise((ok) => {
      const i = document.createElement('input');
      i.type = 'file'; i.accept = '.json,application/json';
      i.onchange = () => {
        const f = i.files[0];
        if (!f) return ok(null);
        const r = new FileReader();
        r.onload = () => ok(String(r.result)); r.onerror = () => ok(null); r.readAsText(f);
      };
      i.oncancel = () => ok(null);
      i.click();
    })
  };
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
