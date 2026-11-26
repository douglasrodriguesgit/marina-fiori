import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import Layout from "./Components/layout/Layout";
import HomePage from "./pages/HomePage";
import AboutPage from "./pages/AboutPage";
import PortfolioPage from "./pages/PortfolioPage";
import TestimonialsPage from "./pages/TestimonialsPage";
import PricingPage from "./pages/PricingPage";
import NotFoundPage from "./pages/NotFoundPage";

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="sobre" element={<AboutPage />} />
          <Route path="portfolio" element={<PortfolioPage />} />
          <Route path="depoimentos" element={<TestimonialsPage />} />
          <Route path="precos" element={<PricingPage />} />

          {/* Compatibilidade com links antigos */}
          <Route path="meconheca" element={<Navigate to="/sobre" replace />} />
          <Route path="preco" element={<Navigate to="/precos" replace />} />
          <Route path="whatsapp" element={<Navigate to="/" replace />} />

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
