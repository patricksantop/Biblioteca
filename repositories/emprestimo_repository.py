from typing import Literal

from sqlalchemy import ColumnElement, Select, and_, func, select
from sqlalchemy.orm import Session, joinedload

from models import Emprestimo, Livro

Situacao = Literal["aberto", "atrasado", "devolvido"]

# Atraso é calculado na consulta, nunca gravado.
EM_ATRASO: ColumnElement[bool] = and_(
    Emprestimo.data_devolucao.is_(None), Emprestimo.data_prevista < func.current_date()
).label("em_atraso")


def travar_livro(db: Session, id_livro: int) -> Livro | None:
    """Trava a linha do livro até o fim da transação, serializando empréstimos do mesmo livro."""
    return db.scalar(select(Livro).where(Livro.id_livro == id_livro).with_for_update())


def contar_abertos_do_livro(db: Session, id_livro: int) -> int:
    consulta = select(func.count()).where(
        Emprestimo.id_livro == id_livro, Emprestimo.data_devolucao.is_(None)
    )
    return db.scalar(consulta) or 0


def usuario_tem_livro_aberto(db: Session, id_usuario: int, id_livro: int) -> bool:
    consulta = select(Emprestimo.id_emprestimo).where(
        Emprestimo.id_usuario == id_usuario,
        Emprestimo.id_livro == id_livro,
        Emprestimo.data_devolucao.is_(None),
    )
    return db.scalar(consulta) is not None


def criar(db: Session, id_usuario: int, id_livro: int) -> Emprestimo:
    emprestimo = Emprestimo(id_usuario=id_usuario, id_livro=id_livro)
    db.add(emprestimo)
    db.flush()
    return emprestimo


def travar_emprestimo(db: Session, id_emprestimo: int) -> Emprestimo | None:
    consulta = select(Emprestimo).where(Emprestimo.id_emprestimo == id_emprestimo).with_for_update()
    return db.scalar(consulta)


def registrar_devolucao(db: Session, emprestimo: Emprestimo) -> None:
    emprestimo.data_devolucao = func.current_date()
    db.flush()


def buscar_com_atraso(db: Session, id_emprestimo: int) -> tuple[Emprestimo, bool]:
    consulta = (
        select(Emprestimo, EM_ATRASO)
        .options(joinedload(Emprestimo.livro), joinedload(Emprestimo.usuario))
        .where(Emprestimo.id_emprestimo == id_emprestimo)
        .execution_options(populate_existing=True)
    )
    emprestimo, em_atraso = db.execute(consulta).one()
    return emprestimo, em_atraso


def _filtrar_situacao(consulta: Select, situacao: Situacao | None) -> Select:
    if situacao == "aberto":
        return consulta.where(Emprestimo.data_devolucao.is_(None))
    if situacao == "devolvido":
        return consulta.where(Emprestimo.data_devolucao.is_not(None))
    if situacao == "atrasado":
        return consulta.where(EM_ATRASO)
    return consulta


def listar(
    db: Session,
    id_usuario: int | None,
    id_livro: int | None,
    situacao: Situacao | None,
    deslocamento: int,
    limite: int | None,
) -> tuple[list[tuple[Emprestimo, bool]], int]:
    """Lista empréstimos (mais recentes primeiro) com o indicador de atraso e o total filtrado."""
    base = select(Emprestimo)
    if id_usuario is not None:
        base = base.where(Emprestimo.id_usuario == id_usuario)
    if id_livro is not None:
        base = base.where(Emprestimo.id_livro == id_livro)
    base = _filtrar_situacao(base, situacao)

    total = db.scalar(select(func.count()).select_from(base.subquery())) or 0

    consulta = (
        base.add_columns(EM_ATRASO)
        .options(joinedload(Emprestimo.livro), joinedload(Emprestimo.usuario))
        .order_by(Emprestimo.data_emprestimo.desc(), Emprestimo.id_emprestimo.desc())
        .offset(deslocamento)
        .limit(limite)
    )
    linhas = [(emprestimo, em_atraso) for emprestimo, em_atraso in db.execute(consulta).all()]
    return linhas, total
