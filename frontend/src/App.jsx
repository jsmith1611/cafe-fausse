import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import ComingSoon from "./pages/ComingSoon.jsx";
import Home from "./pages/Home.jsx";
import NotFound from "./pages/NotFound.jsx";

/** Client-side routes. Every page shares the Layout (navbar + footer). */
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="menu" element={<ComingSoon title="Menu" />} />
        <Route path="reservations" element={<ComingSoon title="Reservations" />} />
        <Route path="about" element={<ComingSoon title="About Us" />} />
        <Route path="gallery" element={<ComingSoon title="Gallery" />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
