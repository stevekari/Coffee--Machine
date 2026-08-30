import React, { useEffect, useRef, useState } from "react";

export default function AnimatedNumber({ value, prefix = "€", decimals = 0 }) {
  const [display, setDisplay] = useState(value);
  const raf = useRef(null);
  const prev = useRef(value);

  useEffect(() => {
    const from = prev.current;
    const to = value;
    prev.current = value;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / 700, 1);
      const e = 1 - Math.pow(1 - t, 3);
      setDisplay(from + (to - from) * e);
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [value]);

  return (
    <span>
      {prefix}
      {display.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
    </span>
  );
}
