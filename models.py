# Espelho das tabelas criadas pelos scripts SQL. Nunca usar Base.metadata.create_all().
from datetime import date

from sqlalchemy import CHAR, Column, Date, ForeignKey, Integer, SmallInteger, String, Table, text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


livro_autor = Table(
    "livro_autor",
    Base.metadata,
    Column("id_livro", ForeignKey("livro.id_livro"), primary_key=True),
    Column("id_autor", ForeignKey("autor.id_autor"), primary_key=True),
)

livro_categoria = Table(
    "livro_categoria",
    Base.metadata,
    Column("id_livro", ForeignKey("livro.id_livro"), primary_key=True),
    Column("id_categoria", ForeignKey("categoria.id_categoria"), primary_key=True),
)


class Usuario(Base):
    __tablename__ = "usuario"

    id_usuario: Mapped[int] = mapped_column(Integer, primary_key=True)
    nome: Mapped[str] = mapped_column(String(150))
    # Único sem diferenciar maiúsculas (índice em lower(email)): gravar sempre em minúsculas.
    email: Mapped[str] = mapped_column(String(150))
    senha_hash: Mapped[str] = mapped_column(String(255))
    # CHECK no banco: 'leitor' ou 'admin'.
    perfil: Mapped[str] = mapped_column(String(10), server_default="leitor")
    data_cadastro: Mapped[date] = mapped_column(Date, server_default=text("CURRENT_DATE"))

    emprestimos: Mapped[list["Emprestimo"]] = relationship(back_populates="usuario")


class Editora(Base):
    __tablename__ = "editora"

    id_editora: Mapped[int] = mapped_column(Integer, primary_key=True)
    nome: Mapped[str] = mapped_column(String(150), unique=True)

    livros: Mapped[list["Livro"]] = relationship(back_populates="editora")


class Autor(Base):
    __tablename__ = "autor"

    id_autor: Mapped[int] = mapped_column(Integer, primary_key=True)
    nome: Mapped[str] = mapped_column(String(150))

    livros: Mapped[list["Livro"]] = relationship(secondary=livro_autor, back_populates="autores")


class Categoria(Base):
    __tablename__ = "categoria"

    id_categoria: Mapped[int] = mapped_column(Integer, primary_key=True)
    nome: Mapped[str] = mapped_column(String(100), unique=True)

    livros: Mapped[list["Livro"]] = relationship(
        secondary=livro_categoria, back_populates="categorias"
    )


class Livro(Base):
    __tablename__ = "livro"

    id_livro: Mapped[int] = mapped_column(Integer, primary_key=True)
    titulo: Mapped[str] = mapped_column(String(200))
    isbn: Mapped[str] = mapped_column(CHAR(13), unique=True)
    ano_publicacao: Mapped[int | None] = mapped_column(SmallInteger)
    qtd_exemplares: Mapped[int] = mapped_column(SmallInteger, server_default="1")
    id_editora: Mapped[int] = mapped_column(ForeignKey("editora.id_editora"))

    editora: Mapped[Editora] = relationship(back_populates="livros")
    autores: Mapped[list[Autor]] = relationship(secondary=livro_autor, back_populates="livros")
    categorias: Mapped[list[Categoria]] = relationship(
        secondary=livro_categoria, back_populates="livros"
    )
    emprestimos: Mapped[list["Emprestimo"]] = relationship(back_populates="livro")


class Emprestimo(Base):
    __tablename__ = "emprestimo"

    id_emprestimo: Mapped[int] = mapped_column(Integer, primary_key=True)
    id_usuario: Mapped[int] = mapped_column(ForeignKey("usuario.id_usuario"))
    id_livro: Mapped[int] = mapped_column(ForeignKey("livro.id_livro"))
    data_emprestimo: Mapped[date] = mapped_column(Date, server_default=text("CURRENT_DATE"))
    # Prazo padrão de 14 dias é default do banco.
    data_prevista: Mapped[date] = mapped_column(Date, server_default=text("CURRENT_DATE + 14"))
    # NULL = em aberto. Atraso é calculado, nunca gravado.
    data_devolucao: Mapped[date | None] = mapped_column(Date)

    usuario: Mapped[Usuario] = relationship(back_populates="emprestimos")
    livro: Mapped[Livro] = relationship(back_populates="emprestimos")


# View do banco (somente leitura): exemplares livres por livro.
vw_livros_disponiveis = Table(
    "vw_livros_disponiveis",
    Base.metadata,
    Column("id_livro", Integer, primary_key=True),
    Column("titulo", String(200)),
    Column("qtd_exemplares", SmallInteger),
    Column("disponiveis", Integer),
)
