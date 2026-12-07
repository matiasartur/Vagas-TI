import { motion } from "motion/react";

function FilterButtons({ name, label, options, selected, onSelect }) {
  return (
    <div className="filter-group">
      <span className="field-label">{label}</span>

      <div className="segmented">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            className={option === selected ? "segment active" : "segment"}
            onClick={() => onSelect(option)}
          >
            {option === selected && (
              <motion.span
                className="segment-highlight"
                layoutId={`highlight-${name}`}
                transition={{ type: "spring", stiffness: 450, damping: 35 }}
              />
            )}
            <span className="segment-text">{option}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default FilterButtons;
