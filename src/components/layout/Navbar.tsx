import { Link, useNavigate } from "react-router-dom";
import LogoLibrary from "@/assets/svg/Logo_library.svg";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Search, X, Menu, ShoppingBag, ChevronDown } from "lucide-react";
import { useAppSelector } from "@/app/hook";
import { useCart } from "@/hooks/useBooks";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function Navbar() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAppSelector((s) => s.auth);
  const { data: cart } = useCart();
  const cartCount = cart?.items?.length ?? 0;
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showMenu, setShowMenu] = useState(false);

  const isAdmin = user?.role === "ADMIN";

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/books?q=${encodeURIComponent(searchQuery.trim())}`);
      setShowMobileSearch(false);
    }
  };

  return (
    <div className="sticky top-0 z-50 w-full bg-white shadow-sm">
      <nav className="max-w-screen-xl mx-auto px-4 md:px-8 py-3 flex items-center gap-4">
        {/* ── Logo ── */}
        <Link
          to={isAdmin ? "/admin" : "/"}
          className="flex items-center gap-2 shrink-0"
        >
          <img src={LogoLibrary} alt="Booky" className="h-8 w-8" />
          <span className="text-xl font-bold">Booky</span>
        </Link>

        {/* ── Desktop center search ── */}
        {!isAdmin && (
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-xs lg:max-w-sm relative mx-auto"
          >
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              placeholder="Search book"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-full border border-neutral-200 bg-neutral-50 pl-9 pr-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            />
          </form>
        )}

        {/* ── Right side ── */}
        <div className="flex items-center gap-3 ml-auto">
          {/* Mobile search toggle (not admin) */}
          {!isAdmin && (
            <button
              className="md:hidden"
              onClick={() => setShowMobileSearch((v) => !v)}
              aria-label="Search"
            >
              <Search className="h-5 w-5" />
            </button>
          )}

          {/* Cart icon — hide for admin */}
          {isAuthenticated && !isAdmin && (
            <Link to="/cart" className="relative" aria-label="Cart">
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-pink-500 text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </Link>
          )}

          {/* Authenticated: avatar + name dropdown */}
          {isAuthenticated && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 focus:outline-none">
                  <div className="w-8 h-8 rounded-full bg-amber-700 flex items-center justify-center text-white text-xs font-bold overflow-hidden shrink-0">
                    {user.profilePhoto ? (
                      <img
                        src={user.profilePhoto}
                        alt={user.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      getInitials(user.name)
                    )}
                  </div>
                  <span className="hidden md:block text-sm font-semibold max-w-[120px] truncate">
                    {user.name}
                  </span>
                  <ChevronDown className="hidden md:block w-4 h-4 text-neutral-500" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-52 rounded-2xl p-2 shadow-lg border-neutral-100"
                align="end"
                sideOffset={8}
              >
                {isAdmin ? (
                  <DropdownMenuItem
                    onClick={() => navigate("/admin")}
                    className="cursor-pointer font-medium py-2.5 px-4 rounded-xl text-blue-600 focus:text-blue-600"
                  >
                    Admin Dashboard
                  </DropdownMenuItem>
                ) : (
                  <>
                    <DropdownMenuItem
                      onClick={() => navigate("/profile")}
                      className="cursor-pointer font-medium py-2.5 px-4 rounded-xl"
                    >
                      Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => navigate("/profile?tab=borrowed")}
                      className="cursor-pointer font-medium py-2.5 px-4 rounded-xl"
                    >
                      Borrowed List
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => navigate("/profile?tab=reviews")}
                      className="cursor-pointer font-medium py-2.5 px-4 rounded-xl"
                    >
                      Reviews
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuItem
                  onClick={() => {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");
                    window.location.href = "/";
                  }}
                  className="cursor-pointer font-medium py-2.5 px-4 rounded-xl text-rose-500 focus:text-rose-500"
                >
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              {/* Guest: hamburger mobile / Login+Register desktop */}
              <div className="hidden md:flex gap-2">
                <Button variant="ghost" onClick={() => navigate("/login")}>
                  Login
                </Button>
                <Button
                  className="rounded-full"
                  onClick={() => navigate("/register")}
                >
                  Register
                </Button>
              </div>
              <button
                className="md:hidden focus:outline-none"
                onClick={() => setShowMenu((v) => !v)}
                aria-label="Menu"
              >
                {showMenu ? (
                  <X className="h-6 w-6" />
                ) : (
                  <Menu className="h-6 w-6" />
                )}
              </button>
            </>
          )}
        </div>
      </nav>

      {/* Mobile search expanded */}
      {showMobileSearch && !isAdmin && (
        <form
          onSubmit={handleSearch}
          className="md:hidden flex items-center gap-2 px-4 pb-3"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              placeholder="Search book"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-full border border-neutral-200 bg-neutral-50 pl-9 pr-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              autoFocus
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setShowMobileSearch(false);
              setSearchQuery("");
            }}
          >
            <X className="h-5 w-5" />
          </button>
        </form>
      )}

      {/* Mobile guest menu */}
      {!isAuthenticated && showMenu && (
        <div className="md:hidden flex gap-2 px-4 pb-3 border-t border-neutral-100">
          <Button
            variant="ghost"
            className="flex-1"
            onClick={() => {
              setShowMenu(false);
              navigate("/login");
            }}
          >
            Login
          </Button>
          <Button
            className="flex-1 rounded-full"
            onClick={() => {
              setShowMenu(false);
              navigate("/register");
            }}
          >
            Register
          </Button>
        </div>
      )}
    </div>
  );
}
