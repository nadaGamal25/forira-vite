import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Login from "./pages/Login/Login";
import Layout from "./pages/Layout/Layout";
import routes from "./routes";

function App() {
  const router = createBrowserRouter([
    {
      path: "/",  
      element: <Login />,
    },
    {
          path: "/",
          element: <Layout />,
          children: [
            ...routes,
          ],
        },
  ]);

  return <RouterProvider router={router} />;
}

export default App;