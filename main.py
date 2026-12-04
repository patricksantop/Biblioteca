# Rodar: uvicorn main:app --reload
import os

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import auth, catalogo, emprestimos, livros, usuarios

load_dotenv()

app = FastAPI(title="Biblioteca virtual")

# Só o frontend (Vite) pode chamar a API pelo navegador.
ORIGENS_FRONTEND = os.getenv(
    "ORIGENS_FRONTEND", "http://localhost:5173,http://127.0.0.1:5173"
).split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=ORIGENS_FRONTEND,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(usuarios.router)
app.include_router(livros.router)
app.include_router(catalogo.router)
app.include_router(emprestimos.router)
