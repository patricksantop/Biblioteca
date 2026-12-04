from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from erros import traduzir_recusa
from models import Autor, Categoria, Editora, Livro
from repositories import catalogo_repository, emprestimo_repository, livro_repository
from repositories.catalogo_repository import Entidade
from schemas import (
    AutorSaida,
    CategoriaSaida,
    EditoraSaida,
    LivroEntrada,
    LivroSaida,
    PaginaLivros,
)


def _para_saida(livro: Livro, disponiveis: int) -> LivroSaida:
    return LivroSaida(
        id_livro=livro.id_livro,
        titulo=livro.titulo,
        isbn=livro.isbn,
        ano_publicacao=livro.ano_publicacao,
        qtd_exemplares=livro.qtd_exemplares,
        disponiveis=disponiveis,
        editora=EditoraSaida.model_validate(livro.editora),
        autores=[AutorSaida.model_validate(a) for a in livro.autores],
        categorias=[CategoriaSaida.model_validate(c) for c in livro.categorias],
    )


def listar_livros(
    db: Session,
    busca: str | None,
    id_autor: int | None,
    id_categoria: int | None,
    id_editora: int | None,
    ano: int | None,
    somente_disponiveis: bool,
    pagina: int,
    tamanho: int,
) -> PaginaLivros:
    linhas, total = livro_repository.listar_livros(
        db,
        busca=busca.strip() or None if busca else None,
        id_autor=id_autor,
        id_categoria=id_categoria,
        id_editora=id_editora,
        ano=ano,
        somente_disponiveis=somente_disponiveis,
        deslocamento=(pagina - 1) * tamanho,
        limite=tamanho,
    )
    itens = [_para_saida(livro, disponiveis) for livro, disponiveis in linhas]
    return PaginaLivros(itens=itens, total=total, pagina=pagina, tamanho=tamanho)


def buscar_livro(db: Session, id_livro: int) -> LivroSaida:
    encontrado = livro_repository.buscar_por_id(db, id_livro)
    if encontrado is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Livro não encontrado")
    return _para_saida(*encontrado)


def _buscar_todos(
    db: Session, modelo: type[Entidade], ids: list[int], rotulo: str
) -> list[Entidade]:
    """Busca as entidades pelos ids e recusa com 422 se algum não existir."""
    pedidos = set(ids)
    encontrados = catalogo_repository.buscar_por_ids(db, modelo, pedidos)
    chave = modelo.__mapper__.primary_key[0].name
    faltando = sorted(pedidos - {getattr(e, chave) for e in encontrados})
    if faltando:
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_CONTENT, f"{rotulo} não encontrado(s): {faltando}"
        )
    return encontrados


def _preencher(db: Session, livro: Livro, dados: LivroEntrada) -> None:
    # Sem autoflush: o livro só vai ao banco depois de completo.
    with db.no_autoflush:
        if catalogo_repository.buscar_por_id(db, Editora, dados.id_editora) is None:
            raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "Editora não encontrada")
        livro.titulo = dados.titulo
        livro.isbn = dados.isbn
        livro.ano_publicacao = dados.ano_publicacao
        livro.qtd_exemplares = dados.qtd_exemplares
        livro.id_editora = dados.id_editora
        livro.autores = _buscar_todos(db, Autor, dados.ids_autores, "Autor(es)")
        livro.categorias = _buscar_todos(db, Categoria, dados.ids_categorias, "Categoria(s)")


def criar_livro(db: Session, dados: LivroEntrada) -> LivroSaida:
    try:
        livro = Livro()
        db.add(livro)
        _preencher(db, livro, dados)
        livro_repository.criar(db, livro)
        db.commit()
    except IntegrityError as erro:
        db.rollback()
        raise traduzir_recusa(erro)
    except HTTPException:
        db.rollback()
        raise
    return buscar_livro(db, livro.id_livro)


def atualizar_livro(db: Session, id_livro: int, dados: LivroEntrada) -> LivroSaida:
    try:
        # Trava o livro para nenhum empréstimo entrar enquanto a quantidade muda.
        livro = emprestimo_repository.travar_livro(db, id_livro)
        if livro is None:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Livro não encontrado")
        abertos = emprestimo_repository.contar_abertos_do_livro(db, id_livro)
        if dados.qtd_exemplares < abertos:
            raise HTTPException(
                status.HTTP_409_CONFLICT,
                f"O livro tem {abertos} empréstimo(s) em aberto; "
                "a quantidade de exemplares não pode ser menor que isso",
            )
        _preencher(db, livro, dados)
        db.commit()
    except IntegrityError as erro:
        db.rollback()
        raise traduzir_recusa(erro)
    except HTTPException:
        db.rollback()
        raise
    return buscar_livro(db, id_livro)


def excluir_livro(db: Session, id_livro: int) -> None:
    """Exclui o livro. Livros com qualquer empréstimo, aberto ou não, ficam (histórico)."""
    try:
        livro = emprestimo_repository.travar_livro(db, id_livro)
        if livro is None:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Livro não encontrado")
        if livro_repository.tem_emprestimos(db, id_livro):
            raise HTTPException(
                status.HTTP_409_CONFLICT,
                "Livro com empréstimos registrados não pode ser excluído",
            )
        livro_repository.excluir(db, livro)
        db.commit()
    except IntegrityError as erro:
        db.rollback()
        raise traduzir_recusa(erro)
    except HTTPException:
        db.rollback()
        raise
