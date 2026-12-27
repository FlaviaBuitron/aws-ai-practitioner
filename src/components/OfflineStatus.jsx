import { useEffect, useState } from 'react';

/** Avisa de que la web ya está guardada en el dispositivo y se puede usar sin conexión. */
export default function OfflineStatus() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let mounted = true;
    navigator.serviceWorker?.ready.then(() => mounted && setReady(true));
    return () => {
      mounted = false;
    };
  }, []);
  return ready ? <p className="small strong green" role="status">✓ Lista para usar sin conexión</p> : null;
}
