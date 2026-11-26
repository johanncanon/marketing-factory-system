// RN-71: el tope de gasto es por proyecto y se revisa antes de cada llamada
// con el costo máximo estimado. Se permite gastar mientras lo gastado más lo
// estimado no pase del tope (igualarlo está permitido).
// Todos los valores van en micro-dólares enteros (RN-81).
export function puedeGastar(
  gastadoMicroUsd: number,
  estimadoMicroUsd: number,
  topeMicroUsd: number,
): boolean {
  return gastadoMicroUsd + estimadoMicroUsd <= topeMicroUsd;
}
