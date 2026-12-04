from typing import Annotated

from fastapi import APIRouter, Depends, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from database import get_db
from models import Usuario
from schemas import RegistroEntrada, Token, UsuarioSaida
from seguranca import criar_token
from services import auth_service

router = APIRouter(prefix="/auth", tags=["autenticação"])


@router.post("/registro", response_model=UsuarioSaida, status_code=status.HTTP_201_CREATED)
def registrar(
    dados: RegistroEntrada, db: Annotated[Session, Depends(get_db)]
) -> Usuario:
    return auth_service.registrar(db, dados)


@router.post("/login", response_model=Token)
def login(
    formulario: Annotated[OAuth2PasswordRequestForm, Depends()],
    db: Annotated[Session, Depends(get_db)],
) -> Token:
    """Formulário OAuth2: o campo `username` recebe o e-mail."""
    usuario = auth_service.autenticar(db, formulario.username, formulario.password)
    return Token(access_token=criar_token(usuario.id_usuario))
