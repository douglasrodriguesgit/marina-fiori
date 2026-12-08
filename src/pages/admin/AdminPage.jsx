import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LogOut } from "lucide-react";
import { site } from "../../data/site";
import AdminLogin from "./AdminLogin";
import Dashboard from "./Dashboard";
import styles from "./Admin.module.css";

// O token fica só no navegador da Marina. Ele não dá acesso a nada sem a API conferir.
const STORAGE_KEY = "mf-admin-token";

const readToken = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) || "";
  } catch {
    return "";
  }
};

/** Pede aos buscadores para não indexar a página enquanto ela estiver aberta. */
function useNoIndex() {
  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    const previousTitle = document.title;
    document.title = `Painel | ${site.name}`;
    return () => {
      meta.remove();
      document.title = previousTitle;
    };
  }, []);
}

export default function AdminPage() {
  useNoIndex();
  const [token, setToken] = useState(readToken);
  const [notice, setNotice] = useState("");

  const signIn = (value) => {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // Navegação privada sem armazenamento: o token vale só nesta aba.
    }
    setNotice("");
    setToken(value);
  };

  const signOut = useCallback((message = "") => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // nada a limpar
    }
    setNotice(message);
    setToken("");
  }, []);

  // Função estável: o painel a usa como dependência das buscas.
  const expire = useCallback(() => signOut("Sua sessão expirou ou a senha mudou. Entre de novo."), [signOut]);

  return (
    <div className={styles.shell}>
      <header className={styles.topbar}>
        <div className={`container ${styles.topbarInner}`}>
          <Link to="/" className={styles.brand}>
            <span className={styles.brandName}>{site.name}</span>
            <span className="label subtle">Painel da agenda</span>
          </Link>
          {token && (
            <button type="button" className={styles.signOut} onClick={() => signOut()}>
              <LogOut size={16} aria-hidden="true" /> Sair
            </button>
          )}
        </div>
      </header>

      <main id="conteudo" className={styles.main}>
        {token ? (
          <Dashboard token={token} onUnauthorized={expire} />
        ) : (
          <AdminLogin onSignIn={signIn} notice={notice} />
        )}
      </main>
    </div>
  );
}
