"use client";

import type { Variants } from "motion/react";
import { motion, useAnimation } from "motion/react";
import { useEffect } from "react";

const pathVariant: Variants = {
  normal: { pathLength: 1, opacity: 1, pathOffset: 0 },
  animate: {
    pathLength: [0, 1],
    opacity: [0, 1],
    pathOffset: [1, 0],
  },
};

const roofVariant: Variants = {
  normal: { pathLength: 1, opacity: 1, pathOffset: 0 },
  animate: {
    pathLength: [0, 1],
    opacity: [0, 1],
    pathOffset: [1, 0],
    scale: [0.8, 1],
  },
};

interface HomeProps extends React.SVGAttributes<SVGSVGElement> {
  width?: number;
  height?: number;
  strokeWidth?: number;
  stroke?: string;
  trigger?: boolean;
}

const HomeAnimate = ({
  width = 40,
  height = 40,
  strokeWidth = 2,
  stroke = "#ffffff",
  trigger = false,
  ...props
}: HomeProps) => {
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
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={width}
        height={height}
        viewBox="0 0 22 22"
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        {...props}
      >
        {/* Roof */}
        <motion.path
          d="M3 12L12 4l9 8"
          variants={roofVariant}
          animate={controls}
          transition={{ duration: 0.6 }}
        />

        {/* House body */}
        <motion.path
          d="M5 12v8h14v-8"
          variants={pathVariant}
          animate={controls}
          transition={{ delay: 0.2, duration: 0.4 }}
        />

        {/* Door */}
        <motion.path
          d="M10 20v-4h4v4"
          variants={pathVariant}
          animate={controls}
          transition={{ delay: 0.4, duration: 0.4 }}
        />
      </svg>
    </div>
  );
};

export { HomeAnimate };
