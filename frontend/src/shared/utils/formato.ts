export const formatearPrecio = (valor: number) => `$ ${valor.toLocaleString('es-AR')}`

export const formatearFecha = (fecha: string) => {
  const conZona = /(Z|[+-]\d\d:\d\d)$/.test(fecha) ? fecha : `${fecha}Z`
  return new Date(conZona).toLocaleString('es-AR')
}
