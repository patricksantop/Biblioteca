from typing import TypeVar

from sqlalchemy import select
from sqlalchemy.orm import Session

from models import Autor, Categoria, Editora

Entidade = TypeVar("Entidade", Autor, Categoria, Editora)


def listar(db: Session, modelo: type[Entidade], busca: str | None) -> list[Entidade]:
    """Lista autores, categorias ou editoras em ordem alfabética, com filtro opcional pelo nome."""
    consulta = select(modelo).order_by(modelo.nome)
    if busca:
        consulta = consulta.where(modelo.nome.ilike(f"%{busca}%"))
    return list(db.scalars(consulta))


def buscar_por_id(db: Session, modelo: type[Entidade], id_: int) -> Entidade | None:
    return db.get(modelo, id_)


def buscar_por_ids(db: Session, modelo: type[Entidade], ids: set[int]) -> list[Entidade]:
    chave = modelo.__mapper__.primary_key[0]
    return list(db.scalars(select(modelo).where(chave.in_(ids))))


def criar(db: Session, modelo: type[Entidade], nome: str) -> Entidade:
    entidade = modelo(nome=nome)
    db.add(entidade)
    db.flush()
    return entidade
