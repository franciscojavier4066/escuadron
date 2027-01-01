// Enemigos sorpresa (pedido de Francisco): desde Difícil, bombas que salen de golpe y corren a explotar contra un héroe, y
// gusanos que brotan del suelo sin aviso, justo debajo. Quitan parte de la vida máxima como daño verdadero: ni la armadura
// ni la resistencia los frenan; los escudos sí.
// Los valores que son una lista van por dificultad: Normal, Difícil, Experto y Diabólico.
export const SORPRESAS = {
  desde: 1, // primera dificultad en la que salen
  limite: 44, // con la horda y ellos juntos, nunca más que estos: lo que cabe en cada envío de la red
};
export const BOMBAS = {
  t: 'Bo',
  primera: 25, // segundos desde que empieza la misión
  cada: [0, 24, 24, 22],
  porHeroe: [0, 6, 6, 6], // cuántas salen alrededor de cada héroe
  ocupados: 0.5, // con un jefe o subjefe despierto, o defendiendo la Vigilia, sale esta parte
  lejos: [330, 430], // a qué distancia del héroe aparecen
  contacto: 20, // explota al quedar a esto del héroe
  radio: 85,
  dano: [0, 0.08, 0.08, 0.1],
  mecha: 9, // segundos: si no alcanza a nadie, explota sola
};
export const GUSANOS = {
  t: 'Gu',
  primera: 36,
  cada: [0, 26, 26, 24],
  brotes: 3, // veces seguidas que salen en cada ataque
  entre: 1.9, // segundos entre un brote y el siguiente
  junto: [0, 1, 1, 2], // además del que sale bajo cada héroe, cuántos más a su lado (en la Vigilia, ninguno)
  lejos: [130, 210], // a qué distancia salen esos
  dura: 5, // segundos que se queda afuera
  radio: 85,
  golpe: [0, 0.07, 0.08, 0.1], // al salir
  porSegundo: [0, 0.1, 0.1, 0.11], // a quien siga en su círculo, sin parar; con varios gusanos juntos no se suma
  muerde: 0.5, // cada cuánto se cobra ese daño
  frena: 0.8, // segundos que sigue lento al salir del círculo
};
