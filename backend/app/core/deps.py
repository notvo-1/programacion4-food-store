from fastapi import Depends, HTTPException, Request
from sqlmodel import select

from app.core.database import session_factory
from app.core.security import decode_access_token
from app.modules.usuarios.models import Usuario


def get_current_user(request: Request) -> Usuario:
    token = request.cookies.get("access_token")
    if not token:
        raise HTTPException(status_code=401, detail="No autenticado")
    username = decode_access_token(token)
    if not username:
        raise HTTPException(status_code=401, detail="Sesión inválida o vencida")
    with session_factory() as session:
        usuario = session.exec(select(Usuario).where(Usuario.username == username)).first()
    if usuario is None:
        raise HTTPException(status_code=401, detail="Usuario inexistente")
    return usuario


def get_current_active_user(usuario: Usuario = Depends(get_current_user)) -> Usuario:
    if usuario.disabled:
        raise HTTPException(status_code=400, detail="Cuenta de usuario desactivada")
    return usuario


def require_role(roles: list[str]):
    def verificar(usuario: Usuario = Depends(get_current_active_user)) -> Usuario:
        if usuario.role not in roles:
            raise HTTPException(status_code=403, detail="No tenés permiso para esta acción")
        return usuario

    return verificar
