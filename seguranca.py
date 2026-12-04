import os
from datetime import UTC, datetime, timedelta

import bcrypt
import jwt
from dotenv import load_dotenv

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY")
if not SECRET_KEY:
    raise RuntimeError("SECRET_KEY não definida no .env")

ALGORITMO = "HS256"
MINUTOS_VALIDADE_TOKEN = int(os.getenv("MINUTOS_VALIDADE_TOKEN", "60"))


def gerar_hash_senha(senha: str) -> str:
    return bcrypt.hashpw(senha.encode(), bcrypt.gensalt()).decode()


def verificar_senha(senha: str, senha_hash: str) -> bool:
    return bcrypt.checkpw(senha.encode(), senha_hash.encode())


def criar_token(id_usuario: int) -> str:
    agora = datetime.now(UTC)
    dados = {
        "sub": str(id_usuario),
        "iat": agora,
        "exp": agora + timedelta(minutes=MINUTOS_VALIDADE_TOKEN),
    }
    return jwt.encode(dados, SECRET_KEY, algorithm=ALGORITMO)


def ler_id_do_token(token: str) -> int | None:
    """Devolve o id do usuário de um token válido, ou None se for inválido ou expirado."""
    try:
        dados = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITMO], options={"require": ["sub", "exp"]})
        return int(dados["sub"])
    except (jwt.InvalidTokenError, ValueError):
        return None
