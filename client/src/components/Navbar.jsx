import { Link } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore.js";
import { LogOut, MessageSquare, Settings, User } from "lucide-react";

const Navbar = () => {
  const { logout, authUser } = useAuthStore();

  return (
    <header
      className="bg-base-100 border-b border-base-300 fixed w-full top-0 z-40 
      backdrop-blur-lg bg-base-100/80"
    >
      <div className="container mx-auto px-4 h-16">
        <div className="flex items-center justify-between h-full">

          {/* LEFT SIDE */}
          <div className="flex items-center gap-6">

            {/* Logo */}
            <Link
              to="/"
              className="flex items-center gap-2.5 hover:opacity-80 transition-all"
            >
              <div className="relative">
                <div className="absolute inset-0 rounded-xl bg-primary/20 blur-md"></div>
                <div
                  className="relative size-9 rounded-xl bg-primary/10 
                  flex items-center justify-center
                  ring-1 ring-primary/30
                  hover:scale-105 transition"
                >
                  <MessageSquare className="w-5 h-5 text-primary" />
                </div>
              </div>
              <h1 className="text-lg font-bold">ChatHub</h1>
            </Link>

            {/* 👋 Full Name Greeting */}
            {authUser && (
  <span className="flex items-center text-sm font-medium text-base-content/80 ml-3">
    Welcome,{" "}
    <span className="font-semibold text-primary">
      {authUser.fullName}
    </span>
  </span>
)}



          </div>

          {/* RIGHT SIDE */}
          <div className="flex items-center gap-2">
            <Link to="/settings" className="btn btn-sm gap-2">
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Settings</span>
            </Link>

            {authUser && (
              <>
                <Link to="/profile" className="btn btn-sm gap-2">
                  <User className="size-5" />
                  <span className="hidden sm:inline">Profile</span>
                </Link>

                <button
                  className="btn btn-ghost btn-sm gap-2"
                  onClick={logout}
                >
                  <LogOut className="size-5" />
                  <span className="hidden sm:inline">Logout</span>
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
