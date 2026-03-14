import { GraduationCap, Mail, MapPin, Phone } from "lucide-react";
import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="bg-accent text-white rounded-full p-1.5">
                <GraduationCap size={22} />
              </div>
              <div>
                <div className="font-display text-xl font-bold">
                  APEX TNPSC ACADEMY
                </div>
              </div>
            </div>
            <p className="text-sm opacity-75 leading-relaxed">
              Premier coaching institute for TNPSC examinations. We have been
              guiding aspirants to achieve their dreams in Tamil Nadu government
              services for over 10 years.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-3 text-accent">Quick Links</h3>
            <ul className="space-y-2 text-sm opacity-80">
              {[
                "/courses",
                "/announcements",
                "/study-materials",
                "/batches",
                "/contact",
              ].map((path) => (
                <li key={path}>
                  <Link to={path} className="hover:opacity-100 capitalize">
                    {path.slice(1).replace("-", " ")}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-3 text-accent">Contact Us</h3>
            <ul className="space-y-2 text-sm opacity-80">
              <li className="flex items-center gap-2">
                <Phone size={14} /> +91 98765 43210
              </li>
              <li className="flex items-center gap-2">
                <Mail size={14} /> info@apextnpsc.com
              </li>
              <li className="flex items-start gap-2">
                <MapPin size={14} className="mt-0.5 shrink-0" /> 45, Anna Salai,
                Chennai - 600002, Tamil Nadu
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 mt-8 pt-6 text-center text-xs opacity-50">
          © {new Date().getFullYear()} Apex TNPSC Academy. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
