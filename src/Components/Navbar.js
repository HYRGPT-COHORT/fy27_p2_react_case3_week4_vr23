import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";

function Navbar() {
  const navigate = useNavigate();
  const { user, userID, isAuthenticated, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const handleLogout = () => {
    signOut();
    closeMenu();
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container">
        <Link
          className="navbar-brand fw-bold"
          to="/products"
          onClick={closeMenu}
        >
          UrbanCart
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className={`collapse navbar-collapse ${menuOpen ? "show" : ""}`}>
          <div className="navbar-nav ms-auto align-items-lg-center">
            <Link className="nav-link" to="/products" onClick={closeMenu}>
              Products
            </Link>

            {isAuthenticated ? (
              <>
                <Link className="nav-link" to="/cart" onClick={closeMenu}>
                  Cart
                </Link>

                <Link className="nav-link" to="/orders" onClick={closeMenu}>
                  Orders
                </Link>

                <span className="navbar-text mx-lg-3">
                  Welcome, {user?.name || "User"}
                </span>

                <button
                  type="button"
                  className="btn btn-outline-light btn-sm mt-2 mt-lg-0"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link className="nav-link" to="/login" onClick={closeMenu}>
                  Login
                </Link>

                <Link className="nav-link" to="/register" onClick={closeMenu}>
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
