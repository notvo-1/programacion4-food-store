from fastapi import HTTPException

from app.core.security import hash_password
from app.modules.usuarios.models import Usuario
from app.modules.usuarios.schemas import UserCreate, UserPublic
from app.modules.usuarios.unit_of_work import UsuarioUnitOfWork


class UsuarioService:
    def __init__(self, uow: UsuarioUnitOfWork) -> None:
        self.uow = uow

    def registrar(self, datos: UserCreate, role: str = "user") -> UserPublic:
        with self.uow as uow:
            if uow.usuarios.get_by_username(datos.username) or uow.usuarios.get_by_email(datos.email):
                raise HTTPException(status_code=409, detail="El username o el email ya existen")
            usuario = Usuario(
                username=datos.username,
                full_name=datos.full_name,
                email=datos.email,
                hashed_password=hash_password(datos.password),
                role=role,
            )
            uow.usuarios.add(usuario)
            return UserPublic.model_validate(usuario)

    def listar(self) -> list[UserPublic]:
        with self.uow as uow:
            return [UserPublic.model_validate(u) for u in uow.usuarios.listar()]

    def cambiar_estado(self, usuario_id: int, disabled: bool, admin_id: int) -> UserPublic:
        with self.uow as uow:
            usuario = uow.usuarios.get_by_id(usuario_id)
            if usuario is None:
                raise HTTPException(status_code=404, detail="Usuario no encontrado")
            if disabled and usuario.id == admin_id:
                raise HTTPException(status_code=400, detail="No podés desactivarte a vos mismo")
            usuario.disabled = disabled
            uow.usuarios.add(usuario)
            return UserPublic.model_validate(usuario)
