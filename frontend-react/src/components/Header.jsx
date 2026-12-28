import { HEADER_TITLE, HEADER_SUBTITLE } from '../constants';

function Header() {
  return (
    <header className="header">
      <div className="container header-content">
        <h1>{HEADER_TITLE}</h1>
        <p className="subtitle">{HEADER_SUBTITLE}</p>
        <nav>
          <a href="#students">Students</a>
          <a href="#register">Register</a>
        </nav>
      </div>
    </header>
  );
}

export default Header;
