import { Outlet } from "react-router-dom";
import { Navbar } from "./Navbar";

export const Layout = () => (
  <div className="flex min-h-screen flex-col">
    <Navbar />
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
      <Outlet />
    </main>
    <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
      InkWell — demo blog platform built with React, Node.js and MongoDB
    </footer>
  </div>
);
