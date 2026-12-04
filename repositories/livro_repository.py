from sqlalchemy import Select, func, select
from sqlalchemy.orm import Session, joinedload, selectinload

from models import Autor, Categoria, Emprestimo, Livro, vw_livros_disponiveis


def _aplicar_filtros(
    consulta: Select,
    busca: str | None,
    id_autor: int | None,
    id_categoria: int | None,
    id_editora: int | None,
    ano: int | None,
    somente_disponiveis: bool,
) -> Select:
    if busca:
        padrao = f"%{busca}%"
        consulta = consulta.where(
            Livro.titulo.ilike(padrao) | Livro.autores.any(Autor.nome.ilike(padrao))
        )
    if id_autor is not None:
        consulta = consulta.where(Livro.autores.any(Autor.id_autor == id_autor))
    if id_categoria is not None:
        consulta = consulta.where(Livro.categorias.any(Categoria.id_categoria == id_categoria))
    if id_editora is not None:
        consulta = consulta.where(Livro.id_editora == id_editora)
    if ano is not None:
        consulta = consulta.where(Livro.ano_publicacao == ano)
    if somente_disponiveis:
        consulta = consulta.where(vw_livros_disponiveis.c.disponiveis > 0)
    return consulta


def listar_livros(
    db: Session,
    busca: str | None,
    id_autor: int | None,
    id_categoria: int | None,
    id_editora: int | None,
    ano: int | None,
    somente_disponiveis: bool,
    deslocamento: int,
    limite: int,
) -> tuple[list[tuple[Livro, int]], int]:
    """Retorna a página de livros com os exemplares disponíveis de cada um e o total filtrado."""
    base = select(Livro).join(
        vw_livros_disponiveis, vw_livros_disponiveis.c.id_livro == Livro.id_livro
    )
    base = _aplicar_filtros(
        base, busca, id_autor, id_categoria, id_editora, ano, somente_disponiveis
    )

    total = db.scalar(select(func.count()).select_from(base.subquery())) or 0

    consulta = (
        base.add_columns(vw_livros_disponiveis.c.disponiveis)
        .options(
            joinedload(Livro.editora),
            selectinload(Livro.autores),
            selectinload(Livro.categorias),
        )
        .order_by(Livro.titulo, Livro.id_livro)
        .offset(deslocamento)
        .limit(limite)
    )
    linhas = [(livro, disponiveis) for livro, disponiveis in db.execute(consulta).all()]
    return linhas, total


def buscar_por_id(db: Session, id_livro: int) -> tuple[Livro, int] | None:
    """Retorna o livro com seus exemplares disponíveis, ou None se não existir."""
    consulta = (
        select(Livro, vw_livros_disponiveis.c.disponiveis)
        .join(vw_livros_disponiveis, vw_livros_disponiveis.c.id_livro == Livro.id_livro)
        .options(
            joinedload(Livro.editora),
            selectinload(Livro.autores),
            selectinload(Livro.categorias),
        )
        .where(Livro.id_livro == id_livro)
    )
    linha = db.execute(consulta).one_or_none()
    return (linha[0], linha[1]) if linha else None


def tem_emprestimos(db: Session, id_livro: int) -> bool:
    consulta = select(Emprestimo.id_emprestimo).where(Emprestimo.id_livro == id_livro).limit(1)
    return db.scalar(consulta) is not None


def criar(db: Session, livro: Livro) -> Livro:
    db.add(livro)
    db.flush()
    return livro


def excluir(db: Session, livro: Livro) -> None:
    db.delete(livro)
    db.flush()
