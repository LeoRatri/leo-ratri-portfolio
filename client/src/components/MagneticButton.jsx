import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export default function MagneticButton({
  children,
  className = '',
  variant = 'primary',
  href,
  to,
  target,
  rel,
  onClick,
  type = 'button',
  strength = 0.24,
  ...rest
}) {
  const ref = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const y = (e.clientY - (rect.top + rect.height / 2)) * strength;
    setOffset({ x, y });
  };

  const handleLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const baseStyles =
    variant === 'primary'
      ? 'bg-accent text-slate-950 font-semibold shadow-glow-sm hover:shadow-glow border border-accent/80'
      : variant === 'secondary'
        ? 'bg-white/5 text-slate-100 hover:bg-white/10 border border-white/15 hover:border-accent/50'
        : 'text-slate-300 hover:text-white border border-transparent hover:border-white/10';

  const classes = `relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl px-5 py-3 text-sm transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-[#07090e] ${baseStyles} ${className}`;

  const content = (
    <motion.span
      className="relative z-10 inline-flex items-center justify-center gap-2"
      animate={{ x: offset.x * 0.45, y: offset.y * 0.45 }}
      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
    >
      {children}
    </motion.span>
  );

  const wrapperProps = {
    ref,
    onMouseMove: handleMove,
    onMouseLeave: handleLeave,
    animate: { x: offset.x, y: offset.y },
    whileTap: { scale: 0.97 },
    transition: { type: 'spring', stiffness: 260, damping: 20, mass: 0.5 },
    className: classes,
  };

  if (to) {
    return (
      <motion.div {...wrapperProps} className="inline-block">
        <Link to={to} className={classes} {...rest}>
          {content}
        </Link>
      </motion.div>
    );
  }

  if (href) {
    return (
      <motion.a
        {...wrapperProps}
        href={href}
        target={target}
        rel={rel || (target === '_blank' ? 'noopener noreferrer' : undefined)}
        {...rest}
      >
        {content}
      </motion.a>
    );
  }

  return (
    <motion.button {...wrapperProps} type={type} onClick={onClick} {...rest}>
      {content}
    </motion.button>
  );
}
