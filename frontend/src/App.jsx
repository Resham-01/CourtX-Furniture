import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import { ToastContainer } from 'react-toastify';
import Header from './components/Header';
import { AuthProvider } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';
import ProductPage from './pages/ProductPage';
import PlaceOrderPage from './pages/PlaceOrderPage';
import OrderPage from './pages/OrderPage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import ShopLocatorPage from './pages/ShopLocatorPage';
import ProductListPage from './pages/ProductListPage';
import ProductEditPage from './pages/ProductEditPage';
import OrderListPage from './pages/OrderListPage';
import SalesReportPage from './pages/SalesReportPage';
import CustomSalesReportPage from './pages/CustomSalesReportPage';

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <Header />
        <main className="py-3 page-content-wrapper">
          <Container>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/shop-locator" element={<ShopLocatorPage />} />
              <Route path="/shops" element={<ShopLocatorPage />} />
              <Route path="/placeorder/:id" element={<PlaceOrderPage />} />
              <Route path="/order/:id" element={<OrderPage />} />
              <Route path="/product/:id" element={<ProductPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/profile" element={<ProfilePage />} />

              {/* Admin Routes */}
              <Route path="/admin/productlist" element={<ProductListPage />} />
              <Route path="/admin/product/:id/edit" element={<ProductEditPage />} />
              <Route path="/admin/orders" element={<OrderListPage />} />
              <Route path="/admin/reports" element={<SalesReportPage />} />
              <Route path="/admin/customreports" element={<CustomSalesReportPage />} />

              <Route path="/" element={<HomePage />} exact />
            </Routes>
          </Container>
        </main>
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="colored"
        />
      </AuthProvider>
    </Router>
  );
};

export default App;
