import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import Loading from "./components/Loading";
import MovieDetails from "./pages/MovieDetails";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Explore from "./pages/explore";
import Recommendation from "./pages/Recommendation";
import Favourites from "./pages/Favourites";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Profile from "./pages/Profile";

const MovieLayout = lazy(() => import("./components/MovieLayout"));

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route element={<ProtectedRoute><Outlet /></ProtectedRoute>}>
          <Route element={<Suspense fallback={<Loading />}><MovieLayout /></Suspense>}>
            <Route path="/profile" element={<Profile />} />
            <Route path="/movie/:id" element={<MovieDetails />} />
            <Route index element={<Home />} />
            <Route path="/recommendations" element={<Recommendation />} />
            <Route path="/favorites" element={<Favourites />} />
            <Route path="/explore" element={<Explore />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
