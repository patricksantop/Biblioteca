from typing import Annotated

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from database import get_db
from dependencias import UsuarioAdmin, UsuarioAtual
from repositories.emprestimo_repository import Situacao
from schemas import EmprestimoEntrada, EmprestimoSaida, PaginaEmprestimos
from services import emprestimo_service

router = APIRouter(prefix="/emprestimos", tags=["empréstimos"])

Sessao = Annotated[Session, Depends(get_db)]


@router.post("", response_model=EmprestimoSaida, status_code=status.HTTP_201_CREATED)
def emprestar(dados: EmprestimoEntrada, usuario: UsuarioAtual, db: Sessao) -> EmprestimoSaida:
    return emprestimo_service.emprestar(db, usuario, dados.id_livro)


@router.get("/meus", response_model=list[EmprestimoSaida])
def meus_emprestimos(
    usuario: UsuarioAtual, db: Sessao, situacao: Situacao | None = None
) -> list[EmprestimoSaida]:
    return emprestimo_service.listar_do_usuario(db, usuario, situacao)


@router.post("/{id_emprestimo}/devolucao", response_model=EmprestimoSaida)
def devolver(id_emprestimo: int, usuario: UsuarioAtual, db: Sessao) -> EmprestimoSaida:
    return emprestimo_service.devolver(db, usuario, id_emprestimo)


@router.get("", response_model=PaginaEmprestimos)
def listar_emprestimos(
    _admin: UsuarioAdmin,
    db: Sessao,
    id_usuario: int | None = None,
    id_livro: int | None = None,
    situacao: Situacao | None = None,
    pagina: Annotated[int, Query(ge=1)] = 1,
    tamanho: Annotated[int, Query(ge=1, le=100)] = 20,
) -> PaginaEmprestimos:
    return emprestimo_service.listar_todos(db, id_usuario, id_livro, situacao, pagina, tamanho)
