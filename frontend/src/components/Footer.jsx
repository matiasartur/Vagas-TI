import { motion } from "motion/react";

import { GitHubIcon, LinkedInIcon } from "./Icons.jsx";

const AUTHOR_NAME = "Artur Matias";
const CURRENT_YEAR = new Date().getFullYear();

const SOCIAL_LINKS = [
  { label: "GitHub", url: "https://github.com/matiasartur", icon: GitHubIcon },
  { label: "LinkedIn", url: "https://www.linkedin.com/in/matiasartur", icon: LinkedInIcon },
];

function SocialLink({ label, url, icon: Icon }) {
  return (
    <motion.a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="social-link"
      aria-label={label}
      title={label}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.92 }}
    >
      <Icon size={18} />
      <span>{label}</span>
    </motion.a>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <p className="footer-credits">
          Desenvolvido por <strong className="gradient-text">{AUTHOR_NAME}</strong>
        </p>

        <div className="social-links">
          {SOCIAL_LINKS.map((link) => (
            <SocialLink key={link.label} {...link} />
          ))}
        </div>

        <p className="footer-note">
          © {CURRENT_YEAR} · Feito com Python, FastAPI e React
        </p>
      </div>
    </footer>
  );
}

export default Footer;
