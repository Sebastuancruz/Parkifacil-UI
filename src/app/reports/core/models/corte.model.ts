/**
 * Modelo Corte - Representa un cierre de parquímetro
 * Datos devueltos por: GET /parquimetros/listar?mes=X&anio=Y
 */
export interface Corte {
  id: number;
  idParquimetro: number;
  alias: string; // Nombre del parquímetro (ej: "CU-001")
  fechaCorte: Date;
  fechaCierre?: Date; // Fecha real del cierre
  totalIngresos: number; // Total en moneda local
  cantidad: number; // Cantidad de tickets vendidos
  estado: 'abierto' | 'cerrado' | 'anulado';
  usuarioResponsable?: string; // Email del usuario que cerró
  zona?: string; // Sector o zona (futuro)
  observaciones?: string;
}
