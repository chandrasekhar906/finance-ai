import React from 'react';
import { motion } from 'framer-motion';

export const Card = ({ children, className = '' }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className={`glass-panel glass-card-glow rounded-2xl p-6 shadow-xl ${className}`}
    >
      {children}
    </motion.div>
  );
};