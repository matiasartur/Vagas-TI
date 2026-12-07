import { SheetIcon } from "./Icons.jsx";
import ThemeToggle from "./ThemeToggle.jsx";

function Header({ theme, onToggleTheme }) {
  return (
    <header className="top-bar">
      <div className="brand">
        <span className="brand-logo">
          <SheetIcon size={18} />
        </span>
        <span className="brand-name">Vagas TI</span>
      </div>

      <ThemeToggle theme={theme} onToggle={onToggleTheme} />
    </header>
  );
}

export default Header;
