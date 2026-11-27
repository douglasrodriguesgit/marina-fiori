import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Car,
  ChevronRight,
  Clock,
  Flower2,
  Home,
  LayoutGrid,
  Map,
  MapPin,
  Tag,
  User,
} from "lucide-react";
import Logo from "../ui/Logo";
import { InstagramIcon, PinterestIcon, WhatsAppIcon } from "../ui/SocialIcons";
import { site } from "../../data/site";
import { buildWhatsAppUrl, messages } from "../../lib/whatsapp";
import styles from "./Footer.module.css";

const external = { target: "_blank", rel: "noopener noreferrer" };

export default function Footer() {
  const { address } = site;
  const bookingUrl = buildWhatsAppUrl(messages.booking);
  const streetLine = [address.street, address.district].filter(Boolean).join(", ");
  const cityLine = [`${address.city} – ${address.state}`, address.zip].filter(Boolean).join(", ");

  const socials = [
    { label: "Instagram", handle: site.instagramHandle, href: site.instagram, Icon: InstagramIcon },
    { label: "Pinterest", handle: site.pinterestHandle, href: site.pinterest, Icon: PinterestIcon },
  ].filter((s) => s.href);

  // Sem redes confirmadas em site.js, o contato exibido é o WhatsApp.
  if (socials.length === 0) {
    socials.push({
      label: "WhatsApp",
      handle: site.whatsappLabel,
      href: buildWhatsAppUrl(messages.default),
      Icon: WhatsAppIcon,
    });
  }

  const menu = [
    { label: "Início", to: "/", Icon: Home },
    { label: "Me conheça", to: "/sobre", Icon: User },
    { label: "Portfólio", to: "/portfolio", Icon: LayoutGrid },
    { label: "Preços & Serviços", to: "/precos", Icon: Tag },
    { label: "Agendamento", href: bookingUrl, Icon: CalendarDays },
  ];

  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.grid}`}>
        <div className={styles.brand}>
          <Logo tone="light" />
          <span className={styles.rule} aria-hidden="true" />
          <p className={styles.text}>{site.footerText}</p>
          {socials.length > 0 && (
            <ul className={styles.social}>
              {socials.map(({ label, handle, href, Icon }) => (
                <li key={label}>
                  <a href={href} {...external}>
                    <span className={styles.socialIcon}>
                      <Icon size={18} />
                    </span>
                    {label} {handle}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={styles.col}>
          <h2 className={styles.title}>Atendimento</h2>
          <p className={styles.pill}>
            <CalendarDays size={16} aria-hidden="true" /> Hora Marcada
          </p>
          <div className={styles.row}>
            <Clock size={20} aria-hidden="true" className={styles.icon} />
            <dl className={styles.hours}>
              {site.hours.map((h) => (
                <div key={h.label}>
                  <dt>{h.label}:</dt>
                  <dd className={h.closed ? styles.closed : undefined}>{h.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className={styles.col}>
          <h2 className={styles.title}>Atelier &amp; Localização</h2>
          <div className={styles.rows}>
            <div className={styles.row}>
              <MapPin size={20} aria-hidden="true" className={styles.icon} />
              <address className={styles.address}>
                <strong>{streetLine}</strong>
                {address.complement && <span>{address.complement}</span>}
                <span>{cityLine}</span>
              </address>
            </div>
            {site.parking && (
              <div className={styles.row}>
                <Car size={20} aria-hidden="true" className={styles.icon} />
                <span>{site.parking}</span>
              </div>
            )}
            {site.mapsUrl && (
              <div className={styles.row}>
                <Map size={20} aria-hidden="true" className={styles.icon} />
                <a className={styles.mapLink} href={site.mapsUrl} {...external}>
                  <span>Ver no Google Maps</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        </div>

        <nav className={styles.col} aria-label="Rodapé">
          <h2 className={styles.title}>Menu exclusivo</h2>
          <ul className={styles.menu}>
            {menu.map(({ label, to, href, Icon }) => {
              const content = (
                <>
                  <Icon size={20} aria-hidden="true" />
                  <span>{label}</span>
                  <ChevronRight size={16} aria-hidden="true" className={styles.chevron} />
                </>
              );
              return (
                <li key={label}>
                  {to ? (
                    <Link to={to}>{content}</Link>
                  ) : (
                    <a href={href} {...external}>
                      {content}
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
          <a className={styles.cta} href={bookingUrl} {...external}>
            <CalendarDays size={18} aria-hidden="true" />
            Reservar Horário
            <ArrowRight size={18} aria-hidden="true" />
          </a>
        </nav>
      </div>

      <div className="container">
        <div className={styles.bottom}>
          <p>
            © {new Date().getFullYear()} Atelier {site.name}. Todos os direitos reservados.
          </p>
          <p className={styles.signature}>
            <Flower2 size={18} aria-hidden="true" />
            Quiet Luxury Beauty Sanctuary • {address.district || address.city}, {address.state}
          </p>
        </div>
      </div>
    </footer>
  );
}
