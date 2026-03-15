import { lazy } from "react";
import ProvidersWrapper from "../utils/ProvidersWrapper";


const Categories = lazy(() => import("../pages/Categories/Categories"));
const Positions = lazy(() => import("../pages/Positions/Positions"));
const Villages = lazy(() => import("../pages/Villages/Villages"));
const Wallet = lazy(() => import("../pages/Wallet/Wallet"));
const Notifications = lazy(() => import("../pages/Notifications/Notifications"));
const About = lazy(() => import("../pages/About/About"));
const SocialMedia = lazy(() => import("../pages/SocialMedia/SocialMedia"));
const QandA = lazy(() => import("../pages/QandA/QandA"));
const ReviewsApp = lazy(() => import("../pages/ReviewsApp/ReviewsApp"));
const Contacts = lazy(() => import("../pages/Contacts/Contacts"));
const Suggests = lazy(() => import("../pages/Suggests/Suggests"));
const AddUser = lazy(() => import("../pages/AddUser/AddUser"));
const Clients = lazy(() => import("../pages/Clients/Clients"));
const Orders = lazy(() => import("../pages/Orders/Orders"));
const Drivers = lazy(() => import("../pages/Drivers/Drivers"));
const DriverDetails = lazy(() => import("../pages/Drivers/DriverDetails"));

const routes = [
    { path: "categories", element: ProvidersWrapper(Categories)() },
    { path: "positions", element: ProvidersWrapper(Positions)() },
    { path: "villages", element: ProvidersWrapper(Villages)() },
    { path: "wallet", element: ProvidersWrapper(Wallet)() },
    { path: "notifications", element: ProvidersWrapper(Notifications)() },
    { path: "about", element: ProvidersWrapper(About)() },
    { path: "media", element: ProvidersWrapper(SocialMedia)() },
    { path: "qAndA", element: ProvidersWrapper(QandA)() },
    { path: "reviews-app", element: ProvidersWrapper(ReviewsApp)() },
    { path: "contacts", element: ProvidersWrapper(Contacts)() },
    { path: "suggests", element: ProvidersWrapper(Suggests)() },
    { path: "add-user", element: ProvidersWrapper(AddUser)() },
    { path: "clients", element: ProvidersWrapper(Clients)() },
    { path: "drivers", element: ProvidersWrapper(Drivers)() },
    { path: "driver-details/:id", element: ProvidersWrapper(DriverDetails)() },
    { path: "orders", element: ProvidersWrapper(Orders)() },

]

export default routes;