import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { CalendarDays, Menu, X } from "lucide-react";
import Logo from "../ui/Logo";
import Button from "../ui/Button";
import { WhatsAppIcon, InstagramIcon } from "../ui/SocialIcons";
import { navLinks, site } from "../../data/site";
import { buildWhatsAppUrl, messages } from "../../lib/whatsapp";
import styles from "./Header.module.css";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Fecha o menu ao trocar de rota
  useEffect(() => setOpen(false), [pathname]);

  // Trava o scroll e fecha com Esc enquanto o menu está aberto
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const bookingUrl = buildWhatsAppUrl(messages.booking);

  return (
    <header className={`${styles.header} ${scrolled || open ? styles.scrolled : ""}`}>
      <div className={`container ${styles.bar}`}>
        <Logo />

        <nav className={styles.nav} aria-label="Principal">
          <ul className={styles.links}>
            {navLinks.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ""}`}
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.actions}>
          <Button href={bookingUrl} size="sm" icon={CalendarDays} className={styles.cta}>
            Agendar horário
          </Button>
          <button
            type="button"
            className={styles.toggle}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div id="menu-mobile" className={`${styles.mobile} ${open ? styles.mobileOpen : ""}`} hidden={!open}>
        <nav className="container" aria-label="Menu mobile">
          <ul className={styles.mobileLinks}>
            {navLinks.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) => `${styles.mobileLink} ${isActive ? styles.mobileActive : ""}`}
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <Button href={bookingUrl} icon={CalendarDays} block>
            Agendar horário
          </Button>
          <div className={styles.mobileSocial}>
            <a href={buildWhatsAppUrl(messages.default)} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon size={18} /> {site.whatsappLabel}
            </a>
            {site.instagram && (
              <a href={site.instagram} target="_blank" rel="noopener noreferrer">
                <InstagramIcon size={18} /> Instagram
              </a>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
