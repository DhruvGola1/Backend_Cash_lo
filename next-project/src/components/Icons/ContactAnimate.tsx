"use client";

import type { Variants } from "motion/react";
import { motion, useAnimation } from "motion/react";
import { useEffect } from "react";

const shakeVariant: Variants = {
  normal: { rotate: 0, x: 0 },
  animate: {
    rotate: Array(30)
      .fill(0)
      .map((_, i) => (i % 2 === 0 ? -2 : 2)),
    x: Array(30)
      .fill(0)
      .map((_, i) => (i % 2 === 0 ? -1 : 1)),
    transition: {
      duration: 0.6,
      ease: "easeInOut",
    },
  },
};

interface ContactProps extends React.SVGAttributes<SVGSVGElement> {
  width?: number;
  height?: number;
  strokeWidth?: number;
  stroke?: string;
  trigger?: boolean;
}

const ContactAnimate = ({
  width = 28,
  height = 28,
  strokeWidth = 2,
  stroke = "#ffffff",
  trigger = false,
  ...props
}: ContactProps) => {
  const controls = useAnimation();

  useEffect(() => {
    if (trigger) controls.start("animate");
    else controls.start("normal");
  }, [trigger]);

  return (
    <div
      style={{
        cursor: "pointer",
        userSelect: "none",
        padding: "4px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
      onMouseEnter={() => controls.start("animate")}
      onMouseLeave={() => controls.start("normal")}
    >
      <motion.svg
        xmlns="http://www.w3.org/2000/svg"
        width={width}
        height={height}
        viewBox="0 0 24 24"
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        animate={controls}
        variants={shakeVariant}
        {...props}
      >
        {/* Phone shape */}
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.1 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.82 12.82 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11l-1.27 1.27a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.82 12.82 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
      </motion.svg>
    </div>
  );
};

export { ContactAnimate };
