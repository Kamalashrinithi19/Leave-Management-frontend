function PageHero({ eyebrow, title, description, accent = 'blue', children }) {
  return (
    <section className={`page-hero page-hero--${accent}`}>
      <div className="page-hero__content">
        <p className="page-hero__eyebrow">{eyebrow}</p>
        <h2 className="page-hero__title">{title}</h2>
        <p className="page-hero__description">{description}</p>
      </div>
      {children ? <div className="page-hero__aside">{children}</div> : null}
    </section>
  );
}

export default PageHero;
