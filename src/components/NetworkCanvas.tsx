import { motion } from 'framer-motion';
export function NetworkCanvas() { return <div className="network-canvas" aria-hidden="true"><div className="grid-floor" />{Array.from({ length: 14 }, (_, index) => <motion.span key={index} className="network-node" style={{ left: `${8 + ((index * 29) % 87)}%`, top: `${10 + ((index * 47) % 75)}%` }} animate={{ opacity: [0.2, 0.9, 0.2], scale: [0.8, 1.15, 0.8] }} transition={{ duration: 3 + index % 4, repeat: Infinity, delay: index * 0.2 }} />)}<div className="aurora aurora-one" /><div className="aurora aurora-two" /></div>;
}
