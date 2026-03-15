import { NavLink, useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";

export default function SideNav({ open, setOpen }) {
      const navigate = useNavigate()
      function logout(){
    localStorage.removeItem('token');
    navigate('/')
  }

const menu = [
  { name: "الفئات", path: "/categories", icon: "fa-table" },
  { name: "المناطق", path: "/positions", icon: "fa-location-dot" },
  { name: "القرى", path: "/villages", icon: "fa-map-location" },
  { name: "العملاء", path: "/clients", icon: "fa-users" },
  { name: "السائقين", path: "/drivers", icon: "fa-clipboard-user" },
  // { name: "السائقين المفضلين", path: "/fav", icon: "fa-heart" },
  { name: "اضافة مستخدم", path: "/add-user", icon: "fa-user" },
  { name: "المحفظة", path: "/wallet", icon: "fa-coins" },
  { name: "الاوردرات", path: "/orders", icon: "fa-truck-arrow-right" },
  { name: "الاشعارات", path: "/notifications", icon: "fa-bell" },
  { name: "عن التطبيق", path: "/about", icon: "fa-tablet-screen-button" },
  { name: "وسائل التواصل", path: "/media", icon: "fa-share-nodes" },
  { name: "الاسئلة الشائعة", path: "/qAndA", icon: "fa-circle-question" },
  { name: "تقييمات التطبيق", path: "/reviews-app", icon: "fa-comments" },
  { name: "المقترحات والشكاوى", path: "/suggests", icon: "fa-circle-exclamation" },
  { name: "طلبات التواصل", path: "/contacts", icon: "fa-comment-dots" },
];

  return (
    <aside
      className={`sidebar-scroll h-screen bg-[#c8e2df] transition-all duration-300 
      ${open ? "w-64" : "w-16"} fixed right-0 top-0 overflow-y-scroll`}
    >

      {/* logo */}
      <div
        className="flex items-center gap-2 p-4 cursor-pointer"
        onClick={() => setOpen(!open)}
      >
        <img src={logo} className="w-10" />
      </div>

      {/* menu */}
      <ul className="mt-4 space-y-2 px-2">
        {menu.map((item, i) => (
          <li key={i}>
            <NavLink
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 p-2 rounded-full bg-white transition-colors
                ${
                  isActive
                    ? "text-(--basic-color)"
                    : "text-[#0c4866] hover:text-(--basic-color)"
                }`
              }
            >
              <i className={`fa-solid ${item.icon}`}></i>
              {open && <span className="font-bold">{item.name}</span>}
            </NavLink>
          </li>
        ))}
        <li>
  <button
    onClick={logout}
    className="flex items-center cursor-pointer gap-3 p-2 text-red-500 hover:bg-white rounded-full w-full"
  >
    <i className="fa-solid fa-right-from-bracket"></i>
    {open && <span>تسجيل الخروج</span>}
  </button>
</li>
      </ul>

    </aside>
  );
}