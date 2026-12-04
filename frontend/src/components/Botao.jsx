import { Link } from "react-router-dom";
import estilos from "./Botao.module.css";

/** Botão do design system. Com `para`, vira um link de navegação com o mesmo visual. */
export default function Botao({
  variante = "primario",
  compacto = false,
  para,
  className = "",
  children,
  ...props
}) {
  const classes = `${estilos.botao} ${estilos[variante]} ${compacto ? estilos.compacto : ""} ${className}`;
  if (para) {
    return (
      <Link to={para} className={classes} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" className={classes} {...props}>
      {children}
    </button>
  );
}
