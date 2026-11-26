import { ArrowUpRight } from "lucide-react";
import Logo from "../ui/Logo";
import { WhatsAppIcon, InstagramIcon, TikTokIcon } from "../ui/SocialIcons";
import { site } from "../../data/site";
import { buildWhatsAppUrl, messages } from "../../lib/whatsapp";
import styles from "./Footer.module.css";

export default function Footer() {
  const { address } = site;
  const cityLine = [address.district, `${address.city} - ${address.state}`, address.zip].filter(Boolean).join(", ");

  const socials = [
    { label: "WhatsApp", href: buildWhatsAppUrl(messages.default), Icon: WhatsAppIcon },
    { label: "Instagram", href: site.instagram, Icon: InstagramIcon },
    { label: "TikTok", href: site.tiktok, Icon: TikTokIcon },
  ].filter((s) => s.href);

  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.grid}`}>
        <div className={styles.brand}>
          <Logo tone="light" withTagline={false} />
          <p className={styles.text}>{site.description}</p>
        </div>

        <div>
          <h2 className={styles.title}>Horário de atendimento</h2>
          <ul className={styles.list}>
            {site.hours.map((h) => (
              <li key={h.label}>
                {h.label}: {h.value}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className={styles.title}>Atelier {site.city}</h2>
          <address className={styles.list}>
            <span>{address.street}</span>
            <span>{cityLine}</span>
          </address>
          {site.mapsUrl && (
            <a className={styles.link} href={site.mapsUrl} target="_blank" rel="noopener noreferrer">
              Como chegar <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
        </div>

        <div>
          <h2 className={styles.title}>Conecte-se</h2>
          <p className={styles.text}>Fale comigo e acompanhe as novidades.</p>
          <ul className={styles.social}>
            {socials.map(({ label, href, Icon }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer">
                  <Icon size={18} /> {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container">
        <p className={styles.bottom}>
          © {new Date().getFullYear()} {site.name} · {site.role}. Todos os direitos reservados.
        </p>
      </div>
    </footer>
  );
}
