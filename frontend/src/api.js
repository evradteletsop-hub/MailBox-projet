// Toutes les requêtes vers le backend passent par ici
const BASE = import.meta.env.VITE_API_URL || '/api';
const KEY = 'mb_token';

export const getToken = () => sessionStorage.getItem(KEY) || localStorage.getItem(KEY);
// remember = true : session conservée à la fermeture du navigateur ; false : session d'onglet
export const setToken = (t, remember = true) => {
  sessionStorage.removeItem(KEY); localStorage.removeItem(KEY);
  if (t) (remember ? localStorage : sessionStorage).setItem(KEY, t);
};

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (f) => { onUnauthorized = f; };

export async function api(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Impossible de joindre le serveur. Vérifiez que le backend est démarré.');
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && getToken()) onUnauthorized();
  if (!res.ok) throw new Error(data.error || 'Une erreur est survenue.');
  return data;
}
