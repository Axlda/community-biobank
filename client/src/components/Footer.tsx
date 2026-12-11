export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <a className="footer-brand" href="/">Community Biobank</a>
          <p>CS412 classroom prototype · Sarajevo, Bosnia and Herzegovina</p>
        </div>
        <nav aria-label="Footer navigation">
          <a href="/recruiting">Be a volunteer</a>
          <a href="/studies">Study Library</a>
          <a href="/qa">Q&A</a>
        </nav>
      </div>
    </footer>
  )
}
