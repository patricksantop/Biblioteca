from sqlalchemy import func, select
from sqlalchemy.orm import Session

from models import Usuario


def buscar_por_id(db: Session, id_usuario: int) -> Usuario | None:
    return db.get(Usuario, id_usuario)


def buscar_por_email(db: Session, email: str) -> Usuario | None:
    return db.scalar(select(Usuario).where(func.lower(Usuario.email) == email.lower()))


def criar(db: Session, nome: str, email: str, senha_hash: str) -> Usuario:
    usuario = Usuario(nome=nome, email=email, senha_hash=senha_hash, perfil="leitor")
    db.add(usuario)
    db.flush()
    db.refresh(usuario)
    return usuario


def listar(
    db: Session, busca: str | None, perfil: str | None, deslocamento: int, limite: int
) -> tuple[list[Usuario], int]:
    """Lista usuários em ordem de nome, filtrando por nome/e-mail e perfil, com o total filtrado."""
    base = select(Usuario)
    if busca:
        padrao = f"%{busca}%"
        base = base.where(Usuario.nome.ilike(padrao) | Usuario.email.ilike(padrao))
    if perfil:
        base = base.where(Usuario.perfil == perfil)
    total = db.scalar(select(func.count()).select_from(base.subquery())) or 0
    consulta = base.order_by(Usuario.nome, Usuario.id_usuario).offset(deslocamento).limit(limite)
    return list(db.scalars(consulta)), total


def travar(db: Session, id_usuario: int) -> Usuario | None:
    return db.scalar(select(Usuario).where(Usuario.id_usuario == id_usuario).with_for_update())
