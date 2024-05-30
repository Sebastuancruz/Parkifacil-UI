export enum API_URLS{
      LOGEO = 'auth/login',
      GET_LISTADO_AGENTES = 'agentes',
      REGISTRAR_AGENTE = 'auth/register',
      GET_AGENTES_TICKET = 'agentes/tickets',
      POST_VENTA_PAQUETE = 'ventas/paquete',
      GET_SALDOS_AGENTES = 'ventas',
      GET_MULTAS_TOTAL = 'multas',
      PUT_PAGAR_MULTA = 'multas/pagar/',
      GET_PAQUETES_SALDO = 'ventas/paquetes',
      GET_COSTOS = 'ventas/costos',
      GET_HISTORIAL = 'ventas/historial/',
      GET_HISTORIAL_AGENTE = 'ventas/historial/agente/',
      GET_USUARIOS_SISTEMA = 'sistema/usuarios',
      GET_COSTOS_SISTEMA = 'sistema/costos',
      UPDATE_COSTOS = 'sistema/costos/actualizar'
}