from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from dependencias import NIVEL_PERFIL
from models import Emprestimo, Usuario
from repositories import emprestimo_repository
from repositories.emprestimo_repository import Situacao
from schemas import EmprestimoAdminSaida, EmprestimoSaida, PaginaEmprestimos

MSG_JA_EMPRESTADO = "Você já está com este livro emprestado"


def _para_saida(emprestimo: Emprestimo, em_atraso: bool) -> EmprestimoAdminSaida:
    return EmprestimoAdminSaida.model_validate(
        {
            "id_emprestimo": emprestimo.id_emprestimo,
            "livro": emprestimo.livro,
            "usuario": emprestimo.usuario,
            "data_emprestimo": emprestimo.data_emprestimo,
            "data_prevista": emprestimo.data_prevista,
            "data_devolucao": emprestimo.data_devolucao,
            "em_atraso": em_atraso,
        }
    )


def emprestar(db: Session, usuario: Usuario, id_livro: int) -> EmprestimoSaida:
    """Cria o empréstimo numa transação com o livro travado, respeitando os exemplares."""
    try:
        livro = emprestimo_repository.travar_livro(db, id_livro)
        if livro is None:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Livro não encontrado")
        if emprestimo_repository.usuario_tem_livro_aberto(db, usuario.id_usuario, id_livro):
            raise HTTPException(status.HTTP_409_CONFLICT, MSG_JA_EMPRESTADO)
        # Regra que o banco não garante: abertos não podem passar de qtd_exemplares.
        if emprestimo_repository.contar_abertos_do_livro(db, id_livro) >= livro.qtd_exemplares:
            raise HTTPException(status.HTTP_409_CONFLICT, "Nenhum exemplar disponível no momento")
        emprestimo = emprestimo_repository.criar(db, usuario.id_usuario, id_livro)
        db.commit()
    except IntegrityError:
        # Índice uk_emprestimo_aberto: mesmo usuário e livro já em aberto.
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, MSG_JA_EMPRESTADO)
    except HTTPException:
        db.rollback()
        raise
    return _para_saida(*emprestimo_repository.buscar_com_atraso(db, emprestimo.id_emprestimo))


def devolver(db: Session, usuario: Usuario, id_emprestimo: int) -> EmprestimoSaida:
    """Registra a devolução com a data de hoje. O dono do empréstimo ou um admin pode registrar."""
    try:
        emprestimo = emprestimo_repository.travar_emprestimo(db, id_emprestimo)
        if emprestimo is None:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Empréstimo não encontrado")
        eh_dono = emprestimo.id_usuario == usuario.id_usuario
        if not eh_dono and NIVEL_PERFIL[usuario.perfil] < NIVEL_PERFIL["admin"]:
            # 404 em vez de 403 para não revelar empréstimos de outros leitores.
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Empréstimo não encontrado")
        if emprestimo.data_devolucao is not None:
            raise HTTPException(status.HTTP_409_CONFLICT, "Este empréstimo já foi devolvido")
        emprestimo_repository.registrar_devolucao(db, emprestimo)
        db.commit()
    except HTTPException:
        db.rollback()
        raise
    return _para_saida(*emprestimo_repository.buscar_com_atraso(db, id_emprestimo))


def listar_do_usuario(
    db: Session, usuario: Usuario, situacao: Situacao | None
) -> list[EmprestimoSaida]:
    linhas, _ = emprestimo_repository.listar(
        db, usuario.id_usuario, None, situacao, deslocamento=0, limite=None
    )
    return [_para_saida(e, atraso) for e, atraso in linhas]


def listar_todos(
    db: Session,
    id_usuario: int | None,
    id_livro: int | None,
    situacao: Situacao | None,
    pagina: int,
    tamanho: int,
) -> PaginaEmprestimos:
    linhas, total = emprestimo_repository.listar(
        db, id_usuario, id_livro, situacao, deslocamento=(pagina - 1) * tamanho, limite=tamanho
    )
    itens = [_para_saida(e, atraso) for e, atraso in linhas]
    return PaginaEmprestimos(itens=itens, total=total, pagina=pagina, tamanho=tamanho)
