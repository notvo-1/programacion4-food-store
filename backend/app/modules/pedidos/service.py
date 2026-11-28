from typing import Optional

from app.modules.pedidos.models import DetallePedido, Pedido, ahora
from app.modules.pedidos.schemas import (
    PedidoCreate,
    PedidoRead,
    PedidosPaginados,
    ResumenPedidos,
)
from app.modules.pedidos.unit_of_work import PedidoUnitOfWork
from app.modules.usuarios.models import Usuario

TRANSICIONES = {
    "PENDIENTE": ["EN_PREPARACION", "CANCELADO"],
    "EN_PREPARACION": ["ENTREGADO", "CANCELADO"],
    "ENTREGADO": [],
    "CANCELADO": [],
}


class ErrorDePedido(Exception):
    pass


class PedidoNoEncontrado(ErrorDePedido):
    pass


class ProductoNoEncontrado(ErrorDePedido):
    pass


class PedidoAjeno(ErrorDePedido):
    pass


class StockInsuficiente(ErrorDePedido):
    pass


class ProductoNoDisponible(ErrorDePedido):
    pass


class ProductoRepetido(ErrorDePedido):
    pass


class TransicionInvalida(ErrorDePedido):
    pass


class PedidoService:
    def __init__(self, uow: PedidoUnitOfWork) -> None:
        self.uow = uow

    def _obtener(self, uow: PedidoUnitOfWork, pedido_id: int) -> Pedido:
        pedido = uow.pedidos.get_by_id(pedido_id)
        if pedido is None:
            raise PedidoNoEncontrado("Pedido no encontrado")
        return pedido

    def _cambiar_estado(self, uow: PedidoUnitOfWork, pedido: Pedido, nuevo: str) -> None:
        if nuevo not in TRANSICIONES[pedido.estado]:
            raise TransicionInvalida(f"No se puede pasar de {pedido.estado} a {nuevo}")
        if nuevo == "CANCELADO":
            for detalle in pedido.items:
                producto = uow.productos.get_by_id(detalle.producto_id)
                if producto is not None:
                    producto.stock += detalle.cantidad
                    uow.productos.add(producto)
        pedido.estado = nuevo
        pedido.updated_at = ahora()
        uow.pedidos.add(pedido)

    def crear(self, usuario: Usuario, datos: PedidoCreate) -> PedidoRead:
        ids = [item.producto_id for item in datos.items]
        if len(ids) != len(set(ids)):
            raise ProductoRepetido("Hay productos repetidos en el pedido")
        with self.uow as uow:
            pedido = uow.pedidos.add(
                Pedido(
                    usuario_id=usuario.id,
                    forma_pago=datos.forma_pago,
                    direccion_entrega=datos.direccion_entrega,
                    notas=datos.notas,
                )
            )
            total = 0.0
            for item in datos.items:
                producto = uow.productos.get_by_id(item.producto_id)
                if producto is None or not producto.activo:
                    raise ProductoNoEncontrado(f"El producto {item.producto_id} no existe")
                if not producto.disponible:
                    raise ProductoNoDisponible(f"{producto.nombre} no está disponible")
                if producto.stock < item.cantidad:
                    raise StockInsuficiente(f"Stock insuficiente de {producto.nombre}")
                producto.stock -= item.cantidad
                uow.productos.add(producto)
                subtotal = producto.precio_base * item.cantidad
                uow.pedidos.add_detalle(
                    DetallePedido(
                        pedido_id=pedido.id,
                        producto_id=producto.id,
                        cantidad=item.cantidad,
                        nombre_producto=producto.nombre,
                        precio_unitario=producto.precio_base,
                        subtotal=subtotal,
                    )
                )
                total += subtotal
            pedido.total = total
            uow.pedidos.add(pedido)
            uow.session.refresh(pedido)
            return PedidoRead.model_validate(pedido)

    def listar(self, usuario: Usuario, estado: Optional[str], skip: int, limit: int) -> PedidosPaginados:
        with self.uow as uow:
            dueno = None if usuario.role == "admin" else usuario.id
            total, pedidos = uow.pedidos.list_by_usuario(dueno, estado, skip, limit)
            return PedidosPaginados(total=total, items=[PedidoRead.model_validate(p) for p in pedidos])

    def resumen(self) -> ResumenPedidos:
        with self.uow as uow:
            cantidades = uow.pedidos.count_by_estado()
            return ResumenPedidos(
                pendientes=cantidades.get("PENDIENTE", 0),
                en_preparacion=cantidades.get("EN_PREPARACION", 0),
                entregados=cantidades.get("ENTREGADO", 0),
                cancelados=cantidades.get("CANCELADO", 0),
                pedidos_hoy=uow.pedidos.count_hoy(),
                ingresos_entregados=uow.pedidos.ingresos_entregados(),
            )

    def obtener(self, usuario: Usuario, pedido_id: int) -> PedidoRead:
        with self.uow as uow:
            pedido = self._obtener(uow, pedido_id)
            if usuario.role != "admin" and pedido.usuario_id != usuario.id:
                raise PedidoAjeno("El pedido es de otro usuario")
            return PedidoRead.model_validate(pedido)

    def cambiar_estado(self, pedido_id: int, nuevo: str) -> PedidoRead:
        with self.uow as uow:
            pedido = self._obtener(uow, pedido_id)
            self._cambiar_estado(uow, pedido, nuevo)
            return PedidoRead.model_validate(pedido)

    def cancelar(self, usuario: Usuario, pedido_id: int) -> PedidoRead:
        with self.uow as uow:
            pedido = self._obtener(uow, pedido_id)
            if pedido.usuario_id != usuario.id:
                raise PedidoAjeno("El pedido es de otro usuario")
            if pedido.estado != "PENDIENTE":
                raise TransicionInvalida("Solo se puede cancelar un pedido en PENDIENTE")
            self._cambiar_estado(uow, pedido, "CANCELADO")
            return PedidoRead.model_validate(pedido)
