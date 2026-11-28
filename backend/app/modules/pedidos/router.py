from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query

from app.core.deps import get_current_active_user, require_role
from app.modules.pedidos.schemas import (
    CambioEstado,
    PedidoCreate,
    PedidoRead,
    PedidosPaginados,
    ResumenPedidos,
)
from app.modules.pedidos.service import (
    ErrorDePedido,
    PedidoAjeno,
    PedidoNoEncontrado,
    PedidoService,
    ProductoNoEncontrado,
)
from app.modules.pedidos.unit_of_work import PedidoUnitOfWork
from app.modules.usuarios.models import Usuario

router = APIRouter(prefix="/pedidos", tags=["Pedidos"])

solo_admin = require_role(["admin"])


def get_pedido_service() -> PedidoService:
    return PedidoService(PedidoUnitOfWork())


def traducir(error: ErrorDePedido) -> HTTPException:
    if isinstance(error, (PedidoNoEncontrado, ProductoNoEncontrado)):
        return HTTPException(status_code=404, detail=str(error))
    if isinstance(error, PedidoAjeno):
        return HTTPException(status_code=403, detail=str(error))
    return HTTPException(status_code=400, detail=str(error))


@router.post("", response_model=PedidoRead, status_code=201)
def crear_pedido(
    datos: PedidoCreate,
    service: PedidoService = Depends(get_pedido_service),
    usuario: Usuario = Depends(get_current_active_user),
):
    try:
        return service.crear(usuario, datos)
    except ErrorDePedido as e:
        raise traducir(e)


@router.get("", response_model=PedidosPaginados)
def listar_pedidos(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    estado: Optional[str] = None,
    service: PedidoService = Depends(get_pedido_service),
    usuario: Usuario = Depends(get_current_active_user),
):
    return service.listar(usuario, estado, skip, limit)


@router.get("/resumen", response_model=ResumenPedidos)
def resumen_pedidos(
    service: PedidoService = Depends(get_pedido_service),
    admin: Usuario = Depends(solo_admin),
):
    return service.resumen()


@router.get("/{pedido_id}", response_model=PedidoRead)
def detalle_pedido(
    pedido_id: int,
    service: PedidoService = Depends(get_pedido_service),
    usuario: Usuario = Depends(get_current_active_user),
):
    try:
        return service.obtener(usuario, pedido_id)
    except ErrorDePedido as e:
        raise traducir(e)


@router.patch("/{pedido_id}/estado", response_model=PedidoRead)
def cambiar_estado(
    pedido_id: int,
    datos: CambioEstado,
    service: PedidoService = Depends(get_pedido_service),
    admin: Usuario = Depends(solo_admin),
):
    try:
        return service.cambiar_estado(pedido_id, datos.estado)
    except ErrorDePedido as e:
        raise traducir(e)


@router.patch("/{pedido_id}/cancelar", response_model=PedidoRead)
def cancelar_pedido(
    pedido_id: int,
    service: PedidoService = Depends(get_pedido_service),
    usuario: Usuario = Depends(get_current_active_user),
):
    try:
        return service.cancelar(usuario, pedido_id)
    except ErrorDePedido as e:
        raise traducir(e)
