from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from models import Usuario
from repositories import usuario_repository
from schemas import RegistroEntrada
from seguranca import gerar_hash_senha, verificar_senha


def registrar(db: Session, dados: RegistroEntrada) -> Usuario:
    email = dados.email.lower()
    if usuario_repository.buscar_por_email(db, email):
        raise HTTPException(status.HTTP_409_CONFLICT, "E-mail já cadastrado")
    try:
        usuario = usuario_repository.criar(db, dados.nome.strip(), email, gerar_hash_senha(dados.senha))
        db.commit()
    except IntegrityError:
        # Cadastro simultâneo com o mesmo e-mail: o índice uk_usuario_email recusa.
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, "E-mail já cadastrado")
    return usuario


def autenticar(db: Session, email: str, senha: str) -> Usuario:
    usuario = usuario_repository.buscar_por_email(db, email.strip())
    if usuario is None or not verificar_senha(senha, usuario.senha_hash):
        raise HTTPException(
            status.HTTP_401_UNAUTHORIZED,
            "E-mail ou senha incorretos",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return usuario
