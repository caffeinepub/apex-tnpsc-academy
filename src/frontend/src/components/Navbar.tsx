import { useQuery } from "@tanstack/react-query";
import { GraduationCap, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { Button } from "./ui/button";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { actor } = useActor();
  const { identity, login, clear: logout } = useInternetIdentity();

  const { data: isAdmin } = useQuery({
    queryKey: ["isAdmin", identity?.getPrincipal().toString()],
    queryFn: () => actor?.isCallerAdmin() ?? Promise.resolve(false),
    enabled: !!actor && !!identity,
  });

  const links = [
    { to: "/", label: "Home" },
    { to: "/courses", label: "Courses" },
    { to: "/announcements", label: "Announcements" },
    { to: "/study-materials", label: "Study Materials" },
    { to: "/batches", label: "Batches" },
    { to: "/contact", label: "Contact" },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-primary text-primary-foreground shadow-nav">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2"
            data-ocid="nav.home.link"
          >
            <div className="bg-accent text-white rounded-full p-1.5">
              <GraduationCap size={22} />
            </div>
            <div className="leading-tight">
              <div className="font-display text-lg font-bold tracking-tight">
                APEX
              </div>
              <div className="text-xs font-medium opacity-80 tracking-widest">
                TNPSC ACADEMY
              </div>
            </div>
          </Link>

          {/* Desktop Links */}
          <div className="hidden lg:flex items-center gap-1">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                data-ocid={`nav.${l.label.toLowerCase().replace(/ /g, "_")}.link`}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors hover:bg-white/10 ${
                  location.pathname === l.to ? "bg-white/20" : ""
                }`}
              >
                {l.label}
              </Link>
            ))}
            {isAdmin && (
              <Link
                to="/admin"
                data-ocid="nav.admin.link"
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors hover:bg-white/10 ${
                  location.pathname === "/admin" ? "bg-white/20" : ""
                }`}
              >
                Admin
              </Link>
            )}
          </div>

          {/* Auth Button */}
          <div className="hidden lg:flex items-center gap-2">
            {identity ? (
              <Button
                size="sm"
                variant="outline"
                className="border-white/30 text-primary-foreground hover:bg-white/10 bg-transparent"
                onClick={() => logout()}
                data-ocid="nav.logout.button"
              >
                Logout
              </Button>
            ) : (
              <Button
                size="sm"
                className="bg-accent text-white hover:bg-accent/90 border-0"
                onClick={() => login()}
                data-ocid="nav.login.button"
              >
                Login
              </Button>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            className="lg:hidden p-2"
            onClick={() => setOpen(!open)}
            data-ocid="nav.mobile_menu.toggle"
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="lg:hidden bg-primary border-t border-white/10 px-4 py-3 space-y-1">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className={`block px-3 py-2 rounded-md text-sm font-medium hover:bg-white/10 ${
                location.pathname === l.to ? "bg-white/20" : ""
              }`}
            >
              {l.label}
            </Link>
          ))}
          {isAdmin && (
            <Link
              to="/admin"
              onClick={() => setOpen(false)}
              className="block px-3 py-2 rounded-md text-sm font-medium hover:bg-white/10"
            >
              Admin
            </Link>
          )}
          <div className="pt-2">
            {identity ? (
              <Button
                size="sm"
                variant="outline"
                className="w-full border-white/30 text-primary-foreground bg-transparent"
                onClick={() => {
                  logout();
                  setOpen(false);
                }}
              >
                Logout
              </Button>
            ) : (
              <Button
                size="sm"
                className="w-full bg-accent text-white border-0"
                onClick={() => {
                  login();
                  setOpen(false);
                }}
              >
                Login
              </Button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
