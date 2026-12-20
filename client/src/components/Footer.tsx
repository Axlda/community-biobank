import { Link } from 'react-router'

type Props = {
  admin: boolean
}

export default function Footer({ admin }: Props) {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <Link
            className="footer-brand"
            to={admin ? '/admin' : '/'}
          >
            Community Biobank
          </Link>

          <p>
            {admin
              ? 'Staff dashboard · Community Biobank'
              : 'CS412 classroom prototype · Sarajevo, Bosnia and Herzegovina'}
          </p>
        </div>

        <nav aria-label="Footer navigation">
          {admin ? (
            <>
              <Link to="/admin">Dashboard</Link>

              <Link to="/admin/applications">
                Applications
              </Link>

              <Link to="/admin/users">
                Users
              </Link>

              <Link to="/admin?view=studies">
                Manage studies
              </Link>
            </>
          ) : (
            <>
              <Link to="/recruiting">
                Be a volunteer
              </Link>

              <Link to="/studies">
                Study Library
              </Link>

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
            </>
          )}
        </nav>
      </div>
    </footer>
  )
}