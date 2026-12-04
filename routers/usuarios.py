from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from database import get_db
from dependencias import UsuarioAdmin, UsuarioAtual
from models import Usuario
from schemas import PaginaUsuarios, Perfil, PerfilEntrada, UsuarioSaida
from services import usuario_service

router = APIRouter(prefix="/usuarios", tags=["usuários"])

Sessao = Annotated[Session, Depends(get_db)]


@router.get("/me", response_model=UsuarioSaida)
def meus_dados(usuario: UsuarioAtual) -> Usuario:
    return usuario


@router.get("", response_model=PaginaUsuarios)
def listar_usuarios(
    _admin: UsuarioAdmin,
    db: Sessao,
    busca: Annotated[str | None, Query(max_length=100, description="Nome ou e-mail")] = None,
    perfil: Perfil | None = None,
    pagina: Annotated[int, Query(ge=1)] = 1,
    tamanho: Annotated[int, Query(ge=1, le=100)] = 20,
) -> PaginaUsuarios:
    return usuario_service.listar_usuarios(db, busca, perfil, pagina, tamanho)


@router.patch("/{id_usuario}/perfil", response_model=UsuarioSaida)
def alterar_perfil(
    id_usuario: int, dados: PerfilEntrada, admin: UsuarioAdmin, db: Sessao
) -> Usuario:
    return usuario_service.alterar_perfil(db, admin, id_usuario, dados.perfil)
