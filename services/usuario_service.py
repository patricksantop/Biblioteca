from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from models import Usuario
from repositories import usuario_repository
from schemas import PaginaUsuarios, Perfil, UsuarioSaida

PERFIS_QUE_ADMIN_GERENCIA = {"leitor", "admin"}


def listar_usuarios(
    db: Session, busca: str | None, perfil: Perfil | None, pagina: int, tamanho: int
) -> PaginaUsuarios:
    usuarios, total = usuario_repository.listar(
        db,
        busca=busca.strip() or None if busca else None,
        perfil=perfil,
        deslocamento=(pagina - 1) * tamanho,
        limite=tamanho,
    )
    itens = [UsuarioSaida.model_validate(u) for u in usuarios]
    return PaginaUsuarios(itens=itens, total=total, pagina=pagina, tamanho=tamanho)


def alterar_perfil(db: Session, quem_altera: Usuario, id_usuario: int, novo_perfil: Perfil) -> Usuario:
    """Aplica as regras de "Perfis e permissões" do CLAUDE.md."""
    try:
        alvo = usuario_repository.travar(db, id_usuario)
        if alvo is None:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Usuário não encontrado")
        if alvo.id_usuario == quem_altera.id_usuario:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Não é permitido alterar o próprio perfil")
        if quem_altera.perfil != "superadmin" and (
            alvo.perfil not in PERFIS_QUE_ADMIN_GERENCIA
            or novo_perfil not in PERFIS_QUE_ADMIN_GERENCIA
        ):
            raise HTTPException(
                status.HTTP_403_FORBIDDEN, "Somente o superadmin gerencia o perfil superadmin"
            )
        alvo.perfil = novo_perfil
        db.commit()
    except HTTPException:
        db.rollback()
        raise
    return alvo
