from datetime import date
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, field_validator


class EsquemaBase(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class EditoraSaida(EsquemaBase):
    id_editora: int
    nome: str


class AutorSaida(EsquemaBase):
    id_autor: int
    nome: str


class CategoriaSaida(EsquemaBase):
    id_categoria: int
    nome: str


class LivroSaida(EsquemaBase):
    id_livro: int
    titulo: str
    isbn: str
    ano_publicacao: int | None
    qtd_exemplares: int
    disponiveis: int
    editora: EditoraSaida
    autores: list[AutorSaida]
    categorias: list[CategoriaSaida]


class PaginaLivros(BaseModel):
    itens: list[LivroSaida]
    total: int
    pagina: int
    tamanho: int


class RegistroEntrada(BaseModel):
    nome: str = Field(min_length=2, max_length=150)
    email: str = Field(max_length=150, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    senha: str = Field(min_length=8)

    @field_validator("senha")
    @classmethod
    def limite_bcrypt(cls, senha: str) -> str:
        # O bcrypt só considera os primeiros 72 bytes da senha.
        if len(senha.encode()) > 72:
            raise ValueError("deve ter no máximo 72 bytes")
        return senha


class UsuarioSaida(EsquemaBase):
    id_usuario: int
    nome: str
    email: str
    perfil: str
    data_cadastro: date


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class EmprestimoEntrada(BaseModel):
    id_livro: int


class LivroResumo(EsquemaBase):
    id_livro: int
    titulo: str


class UsuarioResumo(EsquemaBase):
    id_usuario: int
    nome: str
    email: str


class EmprestimoSaida(EsquemaBase):
    id_emprestimo: int
    livro: LivroResumo
    data_emprestimo: date
    data_prevista: date
    data_devolucao: date | None
    em_atraso: bool


class EmprestimoAdminSaida(EmprestimoSaida):
    usuario: UsuarioResumo


class PaginaEmprestimos(BaseModel):
    itens: list[EmprestimoAdminSaida]
    total: int
    pagina: int
    tamanho: int


Perfil = Literal["leitor", "admin", "superadmin"]
Texto = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]


class LivroEntrada(BaseModel):
    titulo: Annotated[Texto, StringConstraints(max_length=200)]
    isbn: str = Field(pattern=r"^\d{13}$")
    ano_publicacao: int | None = Field(default=None, ge=1000, le=2100)
    qtd_exemplares: int = Field(ge=0, le=32767)
    id_editora: int
    # Regra que o banco não garante: todo livro tem ao menos um autor e uma categoria.
    ids_autores: list[int] = Field(min_length=1)
    ids_categorias: list[int] = Field(min_length=1)


class AutorEntrada(BaseModel):
    nome: Annotated[Texto, StringConstraints(max_length=150)]


class EditoraEntrada(BaseModel):
    nome: Annotated[Texto, StringConstraints(max_length=150)]


class CategoriaEntrada(BaseModel):
    nome: Annotated[Texto, StringConstraints(max_length=100)]


class PerfilEntrada(BaseModel):
    perfil: Perfil


class PaginaUsuarios(BaseModel):
    itens: list[UsuarioSaida]
    total: int
    pagina: int
    tamanho: int
