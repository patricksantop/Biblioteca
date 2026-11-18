from fastapi import FastAPI

# para roar o codigo: uvicorn main:app --reload

app = FastAPI()

from auth_routes import auth_router
from order_routes import order_router

#dizendo para o nosso app usar as rotas definidas dentro do auth_routes.py e order_routes.py
app.include_router(auth_router)
app.include_router(order_router)
