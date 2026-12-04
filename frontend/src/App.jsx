import { Route, Routes } from "react-router-dom";
import RotaProtegida from "./components/RotaProtegida";
import LayoutComBarraLateral from "./layouts/LayoutComBarraLateral";
import Cadastro from "./pages/Cadastro";
import Descobrir from "./pages/Descobrir";
import DetalhesLivro from "./pages/DetalhesLivro";
import Entrar from "./pages/Entrar";
import MeusEmprestimos from "./pages/MeusEmprestimos";
import NaoEncontrada from "./pages/NaoEncontrada";
import AdminCatalogo from "./pages/admin/AdminCatalogo";
import AdminEmprestimos from "./pages/admin/AdminEmprestimos";
import AdminLivros from "./pages/admin/AdminLivros";
import AdminUsuarios from "./pages/admin/AdminUsuarios";
import FormularioLivro from "./pages/admin/FormularioLivro";

const admin = (pagina) => <RotaProtegida perfilMinimo="admin">{pagina}</RotaProtegida>;

export default function App() {
  return (
    <Routes>
      <Route element={<LayoutComBarraLateral />}>
        <Route path="/" element={<Descobrir />} />
        <Route path="/livros/:id" element={<DetalhesLivro />} />
        <Route path="/entrar" element={<Entrar />} />
        <Route path="/cadastro" element={<Cadastro />} />
        <Route
          path="/meus-emprestimos"
          element={
            <RotaProtegida>
              <MeusEmprestimos />
            </RotaProtegida>
          }
        />
        <Route path="/admin/livros" element={admin(<AdminLivros />)} />
        <Route path="/admin/livros/novo" element={admin(<FormularioLivro />)} />
        <Route path="/admin/livros/:id/editar" element={admin(<FormularioLivro />)} />
        <Route path="/admin/catalogo" element={admin(<AdminCatalogo />)} />
        <Route path="/admin/emprestimos" element={admin(<AdminEmprestimos />)} />
        <Route path="/admin/usuarios" element={admin(<AdminUsuarios />)} />
        <Route path="*" element={<NaoEncontrada />} />
      </Route>
    </Routes>
  );
}
