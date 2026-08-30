import { Outlet } from "react-router-dom";
import { Navbar } from "./Navbar";

export const Layout = () => (
  <div className="flex min-h-screen flex-col">
    <Navbar />
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <Outlet />
    </main>
    <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
      ShopHub — demo e-commerce app built with React, Node.js and MongoDB
    </footer>
  </div>
);