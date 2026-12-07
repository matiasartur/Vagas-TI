import { motion } from "motion/react";

function Toggle({ checked, onChange, label }) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />

      <span className={checked ? "toggle-track on" : "toggle-track"}>
        <motion.span className="toggle-thumb" layout transition={{ type: "spring", stiffness: 500, damping: 32 }} />
      </span>

      <span className="toggle-label">{label}</span>
    </label>
  );
}

export default Toggle;
