import { Link } from 'react-router'
export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <Link className="footer-brand" to="/">Community Biobank</Link>
          <p>CS412 classroom prototype · Sarajevo, Bosnia and Herzegovina</p>
        </div>
        <nav aria-label="Footer navigation">
          <Link to="/recruiting">Be a volunteer</Link>
          <Link to="/studies">Study Library</Link>
          <Link to="/qa">Q&A</Link>
          <div className="footer-contact">
            <strong>Contact us: </strong>
            <a href="mailto:info@communitybiobank.com">
              info@communitybiobank.com
            </a>
            <a href="tel:+38767676676">
              +387 67 676 676
            </a>
          </div>
        </nav>
      </div>
    </footer>
  )
}
