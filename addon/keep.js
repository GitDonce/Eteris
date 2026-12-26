export const get = (k, d) => { try { return JSON.parse(localStorage.getItem('eteris.' + k)) ?? d; } catch { return d; } };
export const set = (k, v) => { try { localStorage.setItem('eteris.' + k, JSON.stringify(v)); } catch {} };
