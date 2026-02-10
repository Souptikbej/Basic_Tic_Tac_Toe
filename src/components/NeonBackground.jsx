import React, { useEffect, useState } from "react";
import { motion, useAnimation } from "framer-motion";

// Helper to generate random numbers for chaos
const random = (min, max) => Math.floor(Math.random() * (max - min + 1) + min);

const NeonChaosBackground = () => {
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    // Handle resize for responsiveness
    const handleResize = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    };

    // Set initial size
    handleResize();

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Do not render floating elements until we have window size to avoid hydration mismatch
  if (windowSize.width === 0) return null;

  return (
    <div className="fixed inset-0 w-full h-full bg-black overflow-hidden -z-10 perspective-1000">
      {/* 1. THE VOID LAYER - Slow hue rotation base */}
      <motion.div
        className="absolute inset-0 opacity-40 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-purple-900 via-black to-black"
        animate={{
          filter: ["hue-rotate(0deg)", "hue-rotate(360deg)"],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      />

      {/* 2. THE CYBER GRID - 3D Tilted Plane */}
      <div className="absolute inset-0 flex items-center justify-center transform-gpu [transform:rotateX(60deg)_scale(2)]">
        <motion.div
          className="w-[200vw] h-[200vh] border-[1px] border-cyan-500/20 bg-[size:50px_50px] 
                     [background-image:linear-gradient(to_right,rgba(6,182,212,0.1)_1px,transparent_1px),linear-gradient(to_bottom,rgba(6,182,212,0.1)_1px,transparent_1px)]"
          animate={{
            y: [0, 50],
          }}
          transition={{
            duration: 1,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      </div>

      {/* 3. MASSIVE NEON BLOBS - Creates the lighting */}
      <motion.div
        className="absolute top-1/4 left-1/4 w-96 h-96 bg-fuchsia-600 rounded-full mix-blend-screen filter blur-[100px] opacity-50"
        animate={{
          scale: [1, 1.5, 1],
          x: [0, 100, -100, 0],
          y: [0, -100, 100, 0],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-600 rounded-full mix-blend-screen filter blur-[100px] opacity-50"
        animate={{
          scale: [1.2, 0.8, 1.2],
          x: [0, -150, 50, 0],
          y: [0, 50, -150, 0],
        }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* 4. ERRATIC GLITCH PARTICLES - The "Crazy" Part */}
      {[...Array(20)].map((_, i) => (
        <GlitchSquare
          key={i}
          width={windowSize.width}
          height={windowSize.height}
        />
      ))}

      {/* 5. CRT SCANLINES OVERLAY */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%] z-50" />

      {/* 6. VIGNETTE */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,black_100%)] z-40" />
    </div>
  );
};

// Sub-component for individual glitch particles
const GlitchSquare = ({ width, height }) => {
  const size = random(10, 60);
  const isCircle = Math.random() > 0.5;

  return (
    <motion.div
      className={`absolute border border-white/40 backdrop-blur-sm ${isCircle ? "rounded-full" : "rounded-none"}`}
      style={{
        width: size,
        height: size,
        left: random(0, width),
        top: random(0, height),
        boxShadow: `0 0 ${random(10, 30)}px ${random(0, 1) ? "#06b6d4" : "#d946ef"}`, // Cyan or Magenta glow
      }}
      initial={{ opacity: 0, scale: 0 }}
      animate={{
        opacity: [0, 0.8, 0],
        scale: [0, random(1, 2), 0],
        rotate: [0, random(-180, 180)],
        x: random(-100, 100),
        y: random(-100, 100),
      }}
      transition={{
        duration: random(2, 5),
        repeat: Infinity,
        repeatDelay: random(0, 2),
        ease: "easeInOut",
      }}
    />
  );
};

export default NeonChaosBackground;
