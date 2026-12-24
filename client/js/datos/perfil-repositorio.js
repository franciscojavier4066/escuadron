import { avisar } from './avisos.js';
import { usar } from './conexion/index.js';
import { defProf, normProf } from '../dominio/perfil/perfil.js';

export function inst(id) {
  const v = prof.items[id];
  return v && typeof v === 'object' ? { q: v.q | 0, sd: v.sd | 0 } : { q: 0, sd: 0 };
}
const PKEY = 'escuadron5.v2';
let db = null,
  uid = null,
  cloudOk = false,
  edited = false;
export let prof = defProf();
try {
  const s = localStorage.getItem(PKEY);
  if (s) prof = normProf(JSON.parse(s));
} catch (e) {}
let cBusy = false,
  cPend = false;
async function cloudSave() {
  cPend = true;
  if (cBusy) return;
  cBusy = true;
  while (cPend) {
    cPend = false;
    try {
      await db.doc('data/users/' + uid + '/hero').set(JSON.parse(JSON.stringify(prof)));
      avisar('guardado', true);
    } catch (e) {
      avisar('guardado', false);
    }
  }
  cBusy = false;
}
export function saveProf() {
  edited = true;
  try {
    localStorage.setItem(PKEY, JSON.stringify(prof));
  } catch (e) {}
  if (db && uid && cloudOk) cloudSave();
}
export async function connectDb() {
  try {
    const user = await usar('user');
    uid = user ? await user.id() : null;
    db = uid ? await usar('db') : null;
  } catch (e) {
    db = null;
  }
  if (!db) return;
  try {
    const s = await db.doc('data/users/' + uid + '/hero').get();
    if (s.exists && !edited) prof = normProf(s.data());
    cloudOk = true;
    avisar('guardado', true);
    if (edited) cloudSave();
    avisar('perfil');
  } catch (e) {}
}
