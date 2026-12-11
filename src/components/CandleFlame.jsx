export default function CandleFlame({ small = false }) {
  return (
    <div className={`candle-stage${small ? ' small' : ''}`} aria-hidden="true">
      <div className="candle-halo" />
      <div className="candle-flame" />
      <div className="candle-wick" />
      <div className="candle-body" />
      <div className="candle-holder" />
    </div>
  );
}
