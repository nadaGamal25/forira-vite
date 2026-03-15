import { Outlet } from "react-router-dom";
import { useState } from "react";
import SideNav from "../../components/SideNav";

export default function Layout() {
  const [open, setOpen] = useState(true);

  return (
    <div className="w-full min-h-screen">
 
      {/* sidebar */}
      <SideNav open={open} setOpen={setOpen} />

      {/* main content */}
      <main
        className={` py-6 px-4 transition-all duration-300 
        ${open ? "mr-64" : "mr-16"}
         `}
      >
        <Outlet />
      </main>

    </div>
  );
}