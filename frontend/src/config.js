// En desarrollo (vite dev) la API corre aparte en Django :8000; en producción
// el frontend lo sirve el mismo Django, así que se usan rutas relativas.
export const API_ORIGIN = import.meta.env.DEV ? "http://127.0.0.1:8000" : "";
