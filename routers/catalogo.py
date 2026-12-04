from typing import Annotated

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from database import get_db
from dependencias import UsuarioAdmin
from models import Autor, Categoria, Editora
from schemas import (
    AutorEntrada,
    AutorSaida,
    CategoriaEntrada,
    CategoriaSaida,
    EditoraEntrada,
    EditoraSaida,
)
from services import catalogo_service

router = APIRouter(tags=["catálogo"])

Busca = Annotated[str | None, Query(max_length=100, description="Parte do nome")]
Sessao = Annotated[Session, Depends(get_db)]
CRIADO = status.HTTP_201_CREATED


@router.get("/autores", response_model=list[AutorSaida])
def listar_autores(db: Sessao, busca: Busca = None) -> list[Autor]:
    return catalogo_service.listar_autores(db, busca)


@router.post("/autores", response_model=AutorSaida, status_code=CRIADO)
def criar_autor(dados: AutorEntrada, _admin: UsuarioAdmin, db: Sessao) -> Autor:
    return catalogo_service.criar(db, Autor, dados.nome)


@router.put("/autores/{id_autor}", response_model=AutorSaida)
def renomear_autor(id_autor: int, dados: AutorEntrada, _admin: UsuarioAdmin, db: Sessao) -> Autor:
    return catalogo_service.renomear(db, Autor, id_autor, dados.nome)


@router.get("/categorias", response_model=list[CategoriaSaida])
def listar_categorias(db: Sessao, busca: Busca = None) -> list[Categoria]:
    return catalogo_service.listar_categorias(db, busca)


@router.post("/categorias", response_model=CategoriaSaida, status_code=CRIADO)
def criar_categoria(dados: CategoriaEntrada, _admin: UsuarioAdmin, db: Sessao) -> Categoria:
    return catalogo_service.criar(db, Categoria, dados.nome)


@router.put("/categorias/{id_categoria}", response_model=CategoriaSaida)
def renomear_categoria(
    id_categoria: int, dados: CategoriaEntrada, _admin: UsuarioAdmin, db: Sessao
) -> Categoria:
    return catalogo_service.renomear(db, Categoria, id_categoria, dados.nome)


@router.get("/editoras", response_model=list[EditoraSaida])
def listar_editoras(db: Sessao, busca: Busca = None) -> list[Editora]:
    return catalogo_service.listar_editoras(db, busca)


@router.post("/editoras", response_model=EditoraSaida, status_code=CRIADO)
def criar_editora(dados: EditoraEntrada, _admin: UsuarioAdmin, db: Sessao) -> Editora:
    return catalogo_service.criar(db, Editora, dados.nome)


@router.put("/editoras/{id_editora}", response_model=EditoraSaida)
def renomear_editora(
    id_editora: int, dados: EditoraEntrada, _admin: UsuarioAdmin, db: Sessao
) -> Editora:
    return catalogo_service.renomear(db, Editora, id_editora, dados.nome)
