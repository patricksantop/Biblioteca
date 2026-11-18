#Ciamos as classes do nosso banco de dados, que serão as tabelas do nosso banco de dados.
#Cada classe representa uma tabela e cada atributo da classe representa uma coluna da tabela.
import os
from dotenv import load_dotenv
from sqlalchemy import create_engine

#Cria a conexão com o nosso banco de dados, passando a url de conexão, que é composta pelo tipo do banco de dados, o usuário, a senha, o host e o nome do banco de dados.
load_dotenv()  # lê o .env e coloca as variáveis no ambiente

DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    raise RuntimeError("DATABASE_URL não definida no .env")

engine = create_engine(DATABASE_URL)


