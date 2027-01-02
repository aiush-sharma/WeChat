import { Link, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import BrandLogo from "./BrandLogo";
import { LogOut, Settings } from "lucide-react";

const Navbar = () => {
  const { logout, authUser } = useAuthStore();
  const location = useLocation();

  return (
    <header
      className="fixed top-0 z-40 w-full border-b border-[#eee5de] bg-[#fffaf6]/95 backdrop-blur"
    >
      <div className="container mx-auto h-16 max-w-7xl px-5 sm:px-8">
        <div className="flex items-center justify-between h-full">
          <Link
            to="/"
            className="flex items-center gap-2.5 transition hover:opacity-80"
            aria-label="Mayalu home"
          >
            <BrandLogo alt="" className="h-10 w-auto" />
          </Link>

          <div className="flex items-center gap-2">
            <Link
              to="/settings"
              state={{ from: location.pathname }}
              className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-[#665d56] transition hover:bg-[#f4e9e1] hover:text-[#292521]"
            >
              <Settings className="size-4" />
              <span className="hidden sm:inline">Settings</span>
            </Link>

            {authUser && (
              <>
                <Link
                  to="/profile"
                  className="flex size-10 items-center justify-center rounded-full border border-[#eee5de] bg-white transition hover:border-[#d7b6a6]"
                  aria-label="Profile"
                  title="Profile"
                >
                  <img
                    src={authUser.profilePic || "/avatar.png"}
                    alt="Profile"
                    className="size-8 rounded-full object-cover"
                  />
                </Link>

                <button
                  className="flex size-10 items-center justify-center rounded-full text-[#766d66] transition hover:bg-[#f4e9e1] hover:text-[#d85b3c]"
                  aria-label="Log out"
                  title="Log out"
                  onClick={logout}
                >
                  <LogOut className="size-5" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
export default Navbar;
