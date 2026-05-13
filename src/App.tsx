import { Route, Routes } from "react-router-dom";
import SiteLayout from "./components/layout/SiteLayout";
import AdminLayout from "./components/admin/AdminLayout";

import HomePage from "./pages/HomePage";
import LibraryPage from "./pages/LibraryPage";
import GalleryPage from "./pages/GalleryPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import BookDetailPage from "./pages/BookDetailPage";
import MyLibraryPage from "./pages/MyLibraryPage";
import ReaderPage from "./pages/ReaderPage";

import AdminDashboardPage from "./components/admin/AdminDashboardPage";
import AdminBooksPage from "./components/admin/AdminBooksPage";
import AdminOrdersPage from "./components/admin/AdminOrdersPage";
import AdminGalleryPage from "./components/admin/AdminGalleryPage";
import AdminUpdatesPage from "./components/admin/AdminUpdatesPage";
import AdminUsersPage from "./components/admin/AdminUsersPage";
import AdminCommentsPage from "./components/admin/AdminCommentsPage";
import AdminSlidesPage from "./components/admin/AdminSlidesPage";
import PaymentCallbackPage from "./pages/PaymentCallbackPage";

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/library" element={<LibraryPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/books/:bookId" element={<BookDetailPage />} />
        <Route path="/my-library" element={<MyLibraryPage />} />
        <Route path="/read/:bookId" element={<ReaderPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/payment/callback" element={<PaymentCallbackPage />} />

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="books" element={<AdminBooksPage />} />
          <Route path="orders" element={<AdminOrdersPage />} />
          <Route path="gallery" element={<AdminGalleryPage />} />
          <Route path="updates" element={<AdminUpdatesPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="comments" element={<AdminCommentsPage />} />
          <Route path="slides" element={<AdminSlidesPage />} />
        </Route>
      </Route>
    </Routes>
  );
}