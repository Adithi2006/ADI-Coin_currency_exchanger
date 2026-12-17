import { motion } from 'framer-motion';
export function CoinMark({ small = false }: { small?: boolean }) { return <motion.div className={`coin-mark ${small ? 'coin-mark-small' : ''}`} animate={{ rotateY: 360 }} transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}><span>ADI</span><i>✦</i></motion.div>; }
