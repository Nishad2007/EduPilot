'use client';

import { motion } from 'framer-motion';

export default function FloatingOrb() {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {/* Main Orb */}
      <motion.div
        className="relative w-64 h-64"
        animate={{
          y: [0, -20, 0],
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        {/* Outer glow rings */}
        <motion.div
          className="absolute inset-0 rounded-full bg-accent-blue/20 blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        
        <motion.div
          className="absolute inset-4 rounded-full bg-accent-purple/20 blur-2xl"
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.4, 0.6, 0.4],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />

        {/* Core orb */}
        <div className="absolute inset-8 rounded-full bg-gradient-to-br from-accent-blue via-accent-purple to-accent-cyan opacity-80 blur-md" />
        
        {/* Glass effect */}
        <div className="absolute inset-12 rounded-full glass border border-white/20" />
        
        {/* Rotating rings */}
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-accent-blue/30"
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
        >
          <div className="absolute top-0 left-1/2 w-3 h-3 -ml-1.5 -mt-1.5 rounded-full bg-accent-blue shadow-glow-md" />
        </motion.div>

        <motion.div
          className="absolute inset-8 rounded-full border-2 border-accent-purple/30"
          animate={{ rotate: -360 }}
          transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
        >
          <div className="absolute top-0 left-1/2 w-2 h-2 -ml-1 -mt-1 rounded-full bg-accent-purple shadow-glow-purple-md" />
        </motion.div>
      </motion.div>
    </div>
  );
}
