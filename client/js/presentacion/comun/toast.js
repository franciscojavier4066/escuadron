import { $ } from './dom.js';

export let toastT = 0;
export function toast(s, t = 2) {
  $('toast').textContent = s;
  toastT = t;
}
export function setToastT(v) {
  return (toastT = v);
}
