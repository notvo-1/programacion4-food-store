from datetime import datetime, timezone
from typing import Optional

from sqlmodel import Session, func, select

from app.core.base_repository import BaseRepository
from app.modules.pedidos.models import DetallePedido, Pedido


class PedidoRepository(BaseRepository[Pedido]):
    def __init__(self, session: Session) -> None:
        super().__init__(session, Pedido)

    def add_detalle(self, detalle: DetallePedido) -> DetallePedido:
        self.session.add(detalle)
        self.session.flush()
        return detalle

    def list_by_usuario(
        self, usuario_id: Optional[int], estado: Optional[str], skip: int, limit: int
    ) -> tuple[int, list[Pedido]]:
        consulta = select(Pedido)
        if usuario_id is not None:
            consulta = consulta.where(Pedido.usuario_id == usuario_id)
        if estado:
            consulta = consulta.where(Pedido.estado == estado)
        total = self.session.exec(select(func.count()).select_from(consulta.subquery())).one()
        items = self.session.exec(consulta.order_by(Pedido.id.desc()).offset(skip).limit(limit)).all()
        return total, list(items)

    def count_by_estado(self) -> dict[str, int]:
        filas = self.session.exec(select(Pedido.estado, func.count()).group_by(Pedido.estado)).all()
        return {estado: cantidad for estado, cantidad in filas}

    def count_hoy(self) -> int:
        hoy = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
        return self.session.exec(select(func.count()).select_from(Pedido).where(Pedido.created_at >= hoy)).one()

    def ingresos_entregados(self) -> float:
        total = self.session.exec(select(func.sum(Pedido.total)).where(Pedido.estado == "ENTREGADO")).one()
        return float(total or 0)
