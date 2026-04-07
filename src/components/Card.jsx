function Card({ title, value, subtitle, accent = 'blue' }) {
  const variant = accent.includes('amber') || accent.includes('orange')
    ? 'amber'
    : accent.includes('green') || accent.includes('emerald')
      ? 'green'
      : accent.includes('pink') || accent.includes('rose') || accent.includes('violet')
        ? 'violet'
        : 'blue';

  return (
    <article className={`ui-card ui-card--${variant}`}>
      <div className="ui-card__bar" />
      <p className="ui-card__title">{title}</p>
      <h3 className="ui-card__value">{value}</h3>
      {subtitle ? <p className="ui-card__subtitle">{subtitle}</p> : null}
    </article>
  );
}

export default Card;
