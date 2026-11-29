import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AiOutlineClose, AiOutlineMenu } from "react-icons/ai";
import { motion, AnimatePresence } from "framer-motion";

const navItems = [
  { id: "home", text: "Home", link: "#home" },
  { id: "about", text: "About", link: "#about" },
  { id: "experience", text: "Experience", link: "#experience" },
  { id: "education", text: "Education", link: "#education" },
  { id: "project", text: "Projects", link: "#project" },
  { id: "contact", text: "Contact", link: "#contact" },
];

const Navbar = () => {
  const [nav, setNav] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    const sections = navItems
      .map(({ id }) => document.getElementById(id))
      .filter(Boolean);
    if (!("IntersectionObserver" in window)) return undefined;

    // Observe a narrow activation band beneath the fixed header. Choosing the
    // section nearest its top avoids large sections (like Education) winning
    // the intersection-ratio comparison while Projects is at the header.
    const updateActiveSection = () => {
      const activationLine = 88;
      let current = sections[0]?.id ?? "home";
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= activationLine) current = section.id;
        else break;
      }
      setActiveSection(current);
    };

    const observer = new IntersectionObserver(
      updateActiveSection,
      { rootMargin: "-88px 0px -65% 0px", threshold: 0 }
    );
    sections.forEach((section) => observer.observe(section));
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);
    updateActiveSection();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, []);

  useEffect(() => {
    if (!nav) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setNav(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [nav]);

  const closeMenu = () => setNav(false);
  const mobileMenu = typeof document !== "undefined" && createPortal(
    <AnimatePresence>
      {nav && (
        <>
          <motion.button
            type="button"
            aria-label="Close navigation menu"
            className="mobile-nav-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeMenu}
          />
          <motion.nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            className="mobile-nav-drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.24, ease: "easeOut" }}
          >
            <div className="mobile-nav-heading">
              <span className="text-text-primary font-semibold">Menu</span>
              <button type="button" className="mobile-nav-close" onClick={closeMenu} aria-label="Close menu">
                <AiOutlineClose size={22} />
              </button>
            </div>
            <ul className="mobile-nav-links">
              {navItems.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.link}
                    aria-current={activeSection === item.id ? "location" : undefined}
                    className={activeSection === item.id ? "mobile-nav-link is-active" : "mobile-nav-link"}
                    onClick={() => {
                      setActiveSection(item.id);
                      closeMenu();
                    }}
                  >
                    {item.text}
                  </a>
                </li>
              ))}
            </ul>
          </motion.nav>
        </>
      )}
    </AnimatePresence>,
    document.body
  );

  return (
    <>
      <motion.header
        id="navBar"
        className="navBar site-navbar"
        initial={{ y: -80 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      >
        <a href="#home" className="site-brand" onClick={() => setActiveSection("home")}>Jay Shapariya</a>
        <nav className="desktop-navigation" aria-label="Main navigation">
          <ul className="desktop-nav-list">
            {navItems.map((item) => (
              <li key={item.id} className="desktop-nav-item">
                <a
                  href={item.link}
                  aria-current={activeSection === item.id ? "location" : undefined}
                  className={activeSection === item.id ? "desktop-nav-link is-active" : "desktop-nav-link"}
                  onClick={() => setActiveSection(item.id)}
                >
                  {item.text}
                  {activeSection === item.id && <motion.span layoutId="active-pill" className="desktop-active-pill" transition={{ type: "spring", stiffness: 260, damping: 25 }} />}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button
          type="button"
          className="mobile-nav-toggle"
          aria-label={nav ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={nav}
          aria-controls="mobile-navigation"
          onClick={() => setNav((open) => !open)}
        >
          {nav ? <AiOutlineClose size={24} /> : <AiOutlineMenu size={24} />}
        </button>
      </motion.header>
      {mobileMenu}
    </>
  );
};

export default Navbar;
