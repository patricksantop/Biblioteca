from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from erros import traduzir_recusa
from models import Autor, Categoria, Editora
from repositories import catalogo_repository
from repositories.catalogo_repository import Entidade

NAO_ENCONTRADO = {
    Autor: "Autor não encontrado",
    Categoria: "Categoria não encontrada",
    Editora: "Editora não encontrada",
}


def _limpar(busca: str | None) -> str | None:
    return busca.strip() or None if busca else None


def listar_autores(db: Session, busca: str | None) -> list[Autor]:
    return catalogo_repository.listar(db, Autor, _limpar(busca))


def listar_categorias(db: Session, busca: str | None) -> list[Categoria]:
    return catalogo_repository.listar(db, Categoria, _limpar(busca))


def listar_editoras(db: Session, busca: str | None) -> list[Editora]:
    return catalogo_repository.listar(db, Editora, _limpar(busca))


def criar(db: Session, modelo: type[Entidade], nome: str) -> Entidade:
    try:
        entidade = catalogo_repository.criar(db, modelo, nome)
        db.commit()
    except IntegrityError as erro:
        db.rollback()
        raise traduzir_recusa(erro)
    return entidade


def renomear(db: Session, modelo: type[Entidade], id_: int, nome: str) -> Entidade:
    entidade = catalogo_repository.buscar_por_id(db, modelo, id_)
    if entidade is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NAO_ENCONTRADO[modelo])
    try:
        entidade.nome = nome
        db.commit()
    except IntegrityError as erro:
        db.rollback()
        raise traduzir_recusa(erro)
    return entidade
