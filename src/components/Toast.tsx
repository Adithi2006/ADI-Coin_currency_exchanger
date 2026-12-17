export function Toast({ message, onClose }: { message: string; onClose: () => void }) { return <button className="toast" onClick={onClose}><span className="pulse" />{message}</button>; }
