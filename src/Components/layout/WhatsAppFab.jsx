import { WhatsAppIcon } from "../ui/SocialIcons";
import { buildWhatsAppUrl, messages } from "../../lib/whatsapp";
import styles from "./WhatsAppFab.module.css";

export default function WhatsAppFab() {
  return (
    <a
      className={styles.fab}
      href={buildWhatsAppUrl(messages.default)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Conversar pelo WhatsApp"
    >
      <WhatsAppIcon size={26} />
    </a>
  );
}
