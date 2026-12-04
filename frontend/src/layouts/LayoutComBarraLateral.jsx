import { Outlet } from "react-router-dom";
import BarraLateral from "./BarraLateral";
import estilos from "./LayoutComBarraLateral.module.css";

export default function LayoutComBarraLateral() {
  return (
    <div className={estilos.layout}>
      <BarraLateral />
      <main className={estilos.principal}>
        <div className={estilos.conteudo}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
