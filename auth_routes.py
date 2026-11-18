from fastapi import APIRouter

#Todas as rotas que criarmos dentro deste arquivo serão prefixadas com dominio/auth
auth_router = APIRouter(prefix="/auth", tags=["auth"])
@auth_router.post("/login")
async def login():
    #podemos criar nossa logica de negocio aqui, como por exemplo, verificar se o usuario existe no banco de dados
    
    return {"message": "Login realizado com sucesso"}