import { Suspense, lazy } from "react";
import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import Layout from "./Components/layout/Layout";
import HomePage from "./pages/HomePage";
import AboutPage from "./pages/AboutPage";
import PortfolioPage from "./pages/PortfolioPage";
import TestimonialsPage from "./pages/TestimonialsPage";
import PricingPage from "./pages/PricingPage";
import BookingPage from "./pages/BookingPage";
import ReschedulePage from "./pages/ReschedulePage";
import NotFoundPage from "./pages/NotFoundPage";

// O painel vira um arquivo separado no build: as clientes não baixam esse código.
const AdminPage = lazy(() => import("./pages/admin/AdminPage"));

export default function App() {
  return (
    <HashRouter>
      <Routes>
        {/* Painel da Marina: fora do Layout (sem menu, rodapé nem botão do WhatsApp) */}
        <Route
          path="admin"
          element={
            <Suspense fallback={<p className="container">Carregando o painel…</p>}>
              <AdminPage />
            </Suspense>
          }
        />

        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="sobre" element={<AboutPage />} />
          <Route path="portfolio" element={<PortfolioPage />} />
          <Route path="depoimentos" element={<TestimonialsPage />} />
          <Route path="precos" element={<PricingPage />} />
          <Route path="agendar" element={<BookingPage />} />
          <Route path="remarcar" element={<ReschedulePage />} />

          {/* Compatibilidade com links antigos */}
          <Route path="meconheca" element={<Navigate to="/sobre" replace />} />
          <Route path="preco" element={<Navigate to="/precos" replace />} />
          <Route path="whatsapp" element={<Navigate to="/agendar" replace />} />

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
