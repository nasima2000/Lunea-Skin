
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/authContext";

const navigationLinks = [
  { label: "Home", to: "/" },
  { label: "Shop", to: "/shop" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

function BagIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
    >
      <path
        d="M5.5 8.5h13l1 12h-15l1-12Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
      <path
        d="M9 9V6a3 3 0 0 1 6 0v3"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.5"
      />
    </svg>
  );
}

function MenuIcon({ isOpen }) {
  return isOpen ? (
    <svg aria-hidden="true" className="h-6 w-6" fill="none" viewBox="0 0 24 24">
      <path
        d="m6 6 12 12M18 6 6 18"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.5"
      />
    </svg>
  ) : (
    <svg aria-hidden="true" className="h-6 w-6" fill="none" viewBox="0 0 24 24">
      <path
        d="M4 7h16M4 12h16M4 17h16"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.5"
      />
    </svg>
  );
}

function Navbar() {
  const { user, signOut, error: authError } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);

  const handleLogout = async () => {
    try {
      await signOut();
    } catch {
      // The shared auth error is displayed below the header.
    }
  };

  const closeMenuOnEscape = (event) => {
    if (event.key === "Escape") {
      setIsMenuOpen(false);
      menuButtonRef.current?.focus();
    }
  };

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="relative z-20 border-b border-[#e9e5dc] bg-[#fbfaf6] text-[#303c31]">
      <div className="mx-auto grid min-h-[5.5rem] max-w-7xl grid-cols-[1fr_auto] items-center px-5 sm:px-8 lg:grid-cols-[1fr_auto_1fr] lg:px-12">
        <Link
          aria-label="Lunéa Skin home"
          className="flex w-fit items-center rounded-sm transition-opacity duration-200 hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#69765c]"
          onClick={closeMenu}
          to="/"
        >
          <img
            alt="Lunéa Skin"
            className="h-[4.25rem] w-[4.25rem] object-contain"
            src="/Images/Logo.png"
          />
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-9 lg:flex"
        >
          {navigationLinks.map(({ label, to }) => (
            <Link
              className="relative inline-block py-2 text-sm tracking-[0.12em] text-[#465044] transition-colors duration-200
              hover:text-[#879174] focus-visible:rounded-sm focus-visible:outline-2
              focus-visible:outline-offset-4 focus-visible:outline-[#69765c]
              after:absolute after:bottom-0 after:left-0
              after:h-[1px] after:w-full after:bg-black
              after:content-[''] after:opacity-0
              hover:after:opacity-100"
              key={label}
              to={to}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center justify-self-end gap-4 sm:gap-5">
          <Link
            aria-label="Shopping bag"
            className="rounded-full p-2 text-[#465044] transition-colors duration-200 hover:bg-[#f0efe8] hover:text-[#879174] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#69765c]"
            onClick={closeMenu}
            to="/cart"
          >
            <BagIcon />
          </Link>

          {user && (
            <div className="flex items-center gap-2">
              <span className="hidden text-xs text-[#465044] sm:inline">
                {user.name}
              </span>
              <button
                className="rounded-full px-2 py-2 text-xs text-[#465044] transition-colors duration-200 hover:bg-[#f0efe8] hover:text-[#879174] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#69765c]"
                onClick={handleLogout}
                type="button"
              >
                Log out
              </button>
            </div>
          )}

          <button
            aria-controls="mobile-navigation"
            aria-expanded={isMenuOpen}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            className="rounded-full p-2 text-[#465044] transition-colors duration-200 hover:bg-[#f0efe8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#69765c] lg:hidden"
            onClick={() => setIsMenuOpen((open) => !open)}
            ref={menuButtonRef}
            type="button"
          >
            <MenuIcon isOpen={isMenuOpen} />
          </button>
        </div>
      </div>

      {authError && (
        <p className="px-5 pb-2 text-right text-xs text-red-700" role="alert">
          {authError}
        </p>
      )}

      <div
        className={`overflow-hidden border-t border-[#e9e5dc] bg-[#fbfaf6] transition-[max-height,opacity] duration-300 ease-in-out lg:hidden ${
          isMenuOpen
            ? "visible max-h-80 opacity-100"
            : "invisible max-h-0 opacity-0"
        }`}
        id="mobile-navigation"
        onKeyDown={closeMenuOnEscape}
      >
        <nav
          aria-label="Mobile navigation"
          className="mx-auto flex max-w-7xl flex-col px-6 py-3 sm:px-8"
        >
          {navigationLinks.map(({ label, to }) => (
            <Link
              className="border-b border-[#eeece5] py-4 text-sm tracking-[0.12em] text-[#465044] transition-colors duration-200 last:border-b-0 hover:pl-1 hover:text-[#879174] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#69765c]"
              key={label}
              onClick={closeMenu}
              to={to}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
