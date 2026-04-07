function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="loading-inline">
      <span className="loading-inline__spinner" />
      <span>{label}</span>
    </div>
  );
}

export default LoadingSpinner;
