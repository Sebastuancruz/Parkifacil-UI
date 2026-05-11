/**
 * Modelo Importe - Desglose de ingresos de un corte
 * Datos devueltos por: GET /parquimetros/corte/importe/{corteId}
 */
export interface Importe {
  id: number;
  idCorte: number;
  denominacion: string; // Ej: "Moneda de $1", "Moneda de $5"
  cantidad: number; // Cantidad de monedas/billetes
  monto: number; // Valor unitario
  total: number; // cantidad * monto
  orden: number; // Orden de visualización
}
