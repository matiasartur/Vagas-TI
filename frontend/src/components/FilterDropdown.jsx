import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { CheckIcon, ChevronDownIcon } from "./Icons.jsx";

const OPEN_TRANSITION = { duration: 0.25, ease: "easeOut" };
const MENU_WIDTH = 190;
const SCREEN_MARGIN = 12;

function FilterDropdown({ label, options, selected, onSelect }) {
  const triggerRef = useRef(null);
  const [anchor, setAnchor] = useState(null);
  const isOpen = anchor !== null;

  function open() {
    setAnchor(measureAnchor(triggerRef.current));
  }

  function close() {
    setAnchor(null);
  }

  function choose(option) {
    onSelect(option);
    close();
  }

  useCloseOnEscape(isOpen, close);

  return (
    <div className="filter-group">
      <span className="field-label">{label}</span>

      <FilterTrigger ref={triggerRef} selected={selected} isOpen={false} onClick={open} />

      {createPortal(
        <AnimatePresence>
          {isOpen && (
            <FilterOverlay
              key="overlay"
              anchor={anchor}
              options={options}
              selected={selected}
              onClose={close}
              onChoose={choose}
            />
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
}

function FilterTrigger({ ref, selected, isOpen, onClick }) {
  return (
    <button
      ref={ref}
      type="button"
      className="filter-trigger"
      aria-haspopup="listbox"
      aria-expanded={isOpen}
      onClick={onClick}
    >
      <span className="filter-trigger-text">{selected}</span>

      <motion.span
        className="filter-trigger-chevron"
        initial={false}
        animate={{ rotate: isOpen ? 180 : 0 }}
        transition={OPEN_TRANSITION}
      >
        <ChevronDownIcon size={15} />
      </motion.span>
    </button>
  );
}

function FilterOverlay({ anchor, options, selected, onClose, onChoose }) {
  const anchorStyle = {
    top: anchor.top,
    left: anchor.left,
    width: anchor.width,
  };

  return (
    <motion.div
      className="filter-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={OPEN_TRANSITION}
    >
      <div className="filter-backdrop" onClick={onClose} />

      <div className="filter-floating" style={anchorStyle}>
        <FilterTrigger selected={selected} isOpen={true} onClick={onClose} />

        <FilterMenu
          options={options}
          selected={selected}
          offsetLeft={calculateMenuOffset(anchor)}
          onChoose={onChoose}
        />
      </div>
    </motion.div>
  );
}

function FilterMenu({ options, selected, offsetLeft, onChoose }) {
  return (
    <motion.ul
      className="filter-menu"
      role="listbox"
      style={{ left: offsetLeft, width: MENU_WIDTH }}
      initial={{ opacity: 0, y: -8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.96 }}
      transition={OPEN_TRANSITION}
    >
      {options.map((option) => (
        <li key={option}>
          <FilterMenuOption
            option={option}
            isSelected={option === selected}
            onChoose={onChoose}
          />
        </li>
      ))}
    </motion.ul>
  );
}

function FilterMenuOption({ option, isSelected, onChoose }) {
  return (
    <button
      type="button"
      role="option"
      aria-selected={isSelected}
      className={isSelected ? "filter-option selected" : "filter-option"}
      onClick={() => onChoose(option)}
    >
      {option}
      {isSelected && <CheckIcon size={15} />}
    </button>
  );
}

function measureAnchor(element) {
  const box = element.getBoundingClientRect();

  return {
    top: box.top + window.scrollY,
    left: box.left + window.scrollX,
    width: box.width,
  };
}

function calculateMenuOffset(anchor) {
  const screenWidth = document.documentElement.clientWidth;
  const furthestLeft = screenWidth - MENU_WIDTH - SCREEN_MARGIN;

  return Math.min(0, furthestLeft - anchor.left);
}

function useCloseOnEscape(isOpen, onClose) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function closeOnEscape(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", closeOnEscape);

    return () => {
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen, onClose]);
}

export default FilterDropdown;
