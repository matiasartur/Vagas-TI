import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDownIcon } from "./Icons.jsx";

const QUICK_TRANSITION = { duration: 0.16, ease: "easeOut" };
const HIGHLIGHT_TRANSITION = { type: "spring", stiffness: 500, damping: 38 };

function FilterButtons({ name, label, options, selected, onSelect }) {
  const [isOpen, setIsOpen] = useState(false);

  const visibleOptions = isOpen ? options : [selected];

  function handleClick(option) {
    if (option === selected) {
      setIsOpen(!isOpen);
      return;
    }

    onSelect(option);
    setIsOpen(false);
  }

  function closeWhenFocusLeaves(event) {
    if (event.currentTarget.contains(event.relatedTarget)) {
      return;
    }

    setIsOpen(false);
  }

  return (
    <div className="filter-group">
      <span className="field-label">{label}</span>

      <motion.div
        layout
        transition={QUICK_TRANSITION}
        className="segmented"
        onBlur={closeWhenFocusLeaves}
      >
        <AnimatePresence initial={false} mode="popLayout">
          {visibleOptions.map((option) => (
            <FilterOption
              key={option}
              name={name}
              option={option}
              isSelected={option === selected}
              isOpen={isOpen}
              onClick={() => handleClick(option)}
            />
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

function FilterOption({ name, option, isSelected, isOpen, onClick }) {
  return (
    <motion.button
      layout
      type="button"
      className={isSelected ? "segment active" : "segment"}
      aria-expanded={isSelected ? isOpen : undefined}
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85 }}
      transition={QUICK_TRANSITION}
      onClick={onClick}
    >
      {isSelected && (
        <motion.span
          className="segment-highlight"
          layoutId={`highlight-${name}`}
          transition={HIGHLIGHT_TRANSITION}
        />
      )}

      <span className="segment-text">
        {option}
        {isSelected && (
          <motion.span
            className="segment-chevron"
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={QUICK_TRANSITION}
          >
            <ChevronDownIcon size={14} />
          </motion.span>
        )}
      </span>
    </motion.button>
  );
}

export default FilterButtons;
