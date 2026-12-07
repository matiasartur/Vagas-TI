import { useEffect, useRef, useState } from "react";
import { animate } from "motion/react";

function AnimatedNumber({ value }) {
  const [displayedValue, setDisplayedValue] = useState(0);
  const previousValue = useRef(0);

  useEffect(() => {
    const controls = animate(previousValue.current, value, {
      duration: 0.8,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplayedValue(Math.round(latest)),
    });

    previousValue.current = value;
    return () => controls.stop();
  }, [value]);

  return <>{displayedValue}</>;
}

export default AnimatedNumber;
