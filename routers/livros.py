from typing import Annotated

from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session

from database import get_db
from dependencias import UsuarioAdmin
from schemas import LivroEntrada, LivroSaida, PaginaLivros
from services import livro_service

router = APIRouter(prefix="/livros", tags=["livros"])


@router.get("", response_model=PaginaLivros)
def listar_livros(
    db: Annotated[Session, Depends(get_db)],
    busca: Annotated[str | None, Query(max_length=100, description="Título ou autor")] = None,
    id_autor: int | None = None,
    id_categoria: int | None = None,
    id_editora: int | None = None,
    ano: int | None = None,
    disponivel: bool = False,
    pagina: Annotated[int, Query(ge=1)] = 1,
    tamanho: Annotated[int, Query(ge=1, le=100)] = 20,
) -> PaginaLivros:
    return livro_service.listar_livros(
        db, busca, id_autor, id_categoria, id_editora, ano, disponivel, pagina, tamanho
    )


@router.get("/{id_livro}", response_model=LivroSaida)
def buscar_livro(id_livro: int, db: Annotated[Session, Depends(get_db)]) -> LivroSaida:
    return livro_service.buscar_livro(db, id_livro)


@router.post("", response_model=LivroSaida, status_code=status.HTTP_201_CREATED)
def criar_livro(
    dados: LivroEntrada, _admin: UsuarioAdmin, db: Annotated[Session, Depends(get_db)]
) -> LivroSaida:
    return livro_service.criar_livro(db, dados)


@router.put("/{id_livro}", response_model=LivroSaida)
def atualizar_livro(
    id_livro: int,
    dados: LivroEntrada,
    _admin: UsuarioAdmin,
    db: Annotated[Session, Depends(get_db)],
) -> LivroSaida:
    return livro_service.atualizar_livro(db, id_livro, dados)


@router.delete("/{id_livro}", status_code=status.HTTP_204_NO_CONTENT)
def excluir_livro(
    id_livro: int, _admin: UsuarioAdmin, db: Annotated[Session, Depends(get_db)]
) -> Response:
    livro_service.excluir_livro(db, id_livro)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
