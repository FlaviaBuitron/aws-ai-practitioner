export default function Finish({ value, ok = true, title, children }) {
  return (
    <div className="player finish">
      <div className="finish-card">
        <div className={`finish-ring ${ok ? 'ok' : 'ko'}`}>{value}</div>
        <h1>{title}</h1>
        {children}
      </div>
    </div>
  );
}
