import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Provider } from "react-redux";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { store } from "./app/store";
import AppLayout from "./components/layout/AppLayout";
import HomePage from "./features/homepage/HomePage";
import LoginPage from "./features/auth/LoginPage";
import RegisterPage from "./features/auth/RegisterPage";
import BookListPage from "./features/books/BookListPage";
import CategoryPage from "./features/books/CategoryPage";
import BookDetail from "./features/books/BookDetail";
import AuthorPage from "./features/author/AuthorPage";
import ProfilePage from "./features/profile/MyProfile";
import CartPage from "./features/cart/CartPage";
import CheckoutPage from "./features/cart/CheckoutPage";
import AdminPage from "./features/admin/AdminPage";
import BookFormPage from "./features/admin/BookFormPage";
import ProtectedRoute from "./components/layout/ProtectedRoute";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 10,
      retry: 3,
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route element={<AppLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/books" element={<BookListPage />} />
              <Route path="/books/:categoryName" element={<CategoryPage />} />
              <Route path="/book/:id" element={<BookDetail />} />
              <Route path="/author/:id" element={<AuthorPage />} />
              <Route element={<ProtectedRoute />}>
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/cart/checkout" element={<CheckoutPage />} />
              </Route>
              <Route element={<ProtectedRoute adminOnly={true} />}>
                <Route path="/admin" element={<AdminPage />} />
                <Route path="/admin/book/new" element={<BookFormPage />} />
                <Route path="/admin/book/edit/:id" element={<BookFormPage />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </QueryClientProvider>
    </Provider>
  );
}
