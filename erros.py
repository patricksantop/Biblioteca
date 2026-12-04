from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError

# Restrição do banco → (status HTTP, mensagem). Nomes vêm de biblioteca_criacao_postgres.sql.
RECUSAS_DO_BANCO: dict[str, tuple[int, str]] = {
    "uk_livro_isbn": (status.HTTP_409_CONFLICT, "ISBN já cadastrado"),
    "uk_editora_nome": (status.HTTP_409_CONFLICT, "Editora já cadastrada"),
    "uk_categoria_nome": (status.HTTP_409_CONFLICT, "Categoria já cadastrada"),
    "uk_usuario_email": (status.HTTP_409_CONFLICT, "E-mail já cadastrado"),
    "uk_emprestimo_aberto": (status.HTTP_409_CONFLICT, "Você já está com este livro emprestado"),
    "fk_emp_livro": (
        status.HTTP_409_CONFLICT,
        "Livro com empréstimos registrados não pode ser excluído",
    ),
    "fk_livro_editora": (status.HTTP_422_UNPROCESSABLE_CONTENT, "Editora não encontrada"),
    "fk_la_autor": (status.HTTP_422_UNPROCESSABLE_CONTENT, "Autor não encontrado"),
    "fk_lc_categoria": (status.HTTP_422_UNPROCESSABLE_CONTENT, "Categoria não encontrada"),
}


def traduzir_recusa(erro: IntegrityError) -> HTTPException:
    restricao = getattr(getattr(erro.orig, "diag", None), "constraint_name", None)
    codigo, mensagem = RECUSAS_DO_BANCO.get(
        restricao, (status.HTTP_409_CONFLICT, "Operação recusada pelo banco de dados")
    )
    return HTTPException(codigo, mensagem)
