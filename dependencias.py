from collections.abc import Callable
from typing import Annotated

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from database import get_db
from models import Usuario
from repositories import usuario_repository
from seguranca import ler_id_do_token

oauth2 = OAuth2PasswordBearer(tokenUrl="/auth/login")

# Cada perfil herda as permissões dos anteriores.
NIVEL_PERFIL = {"leitor": 1, "admin": 2, "superadmin": 3}


def usuario_atual(
    token: Annotated[str, Depends(oauth2)],
    db: Annotated[Session, Depends(get_db)],
) -> Usuario:
    """Carrega o usuário do token a cada requisição, para mudanças de perfil valerem na hora."""
    id_usuario = ler_id_do_token(token)
    usuario = usuario_repository.buscar_por_id(db, id_usuario) if id_usuario else None
    if usuario is None:
        raise HTTPException(
            status.HTTP_401_UNAUTHORIZED,
            "Token inválido ou expirado",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return usuario


def exigir_perfil(perfil_minimo: str) -> Callable[[Usuario], Usuario]:
    def verificar(usuario: Annotated[Usuario, Depends(usuario_atual)]) -> Usuario:
        if NIVEL_PERFIL[usuario.perfil] < NIVEL_PERFIL[perfil_minimo]:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Sem permissão para esta ação")
        return usuario

    return verificar


UsuarioAtual = Annotated[Usuario, Depends(usuario_atual)]
UsuarioAdmin = Annotated[Usuario, Depends(exigir_perfil("admin"))]
