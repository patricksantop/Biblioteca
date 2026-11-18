from fastapi import APIRouter

#Todas as rotas que criarmos dentro deste arquivo serão prefixadas com dominio/orders
order_router = APIRouter(prefix="/emprestimos", tags=["orders"])

#O nosso caminho entao é dominio/emprestimos/lista
@order_router.get("/")
async def get_orders():
    #podemos criar nossa logica de negocio aqui, como por exemplo, buscar os emprestimos no banco de dados
    return {"message": "Lista de emprestimos"}