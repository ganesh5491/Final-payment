import React, { useEffect, useState } from 'react';
import { Route, Switch, Router } from 'wouter';
import Navbar from './components/Layout/Navbar';
import Footer from './components/Layout/Footer';
import Hero from './components/HomePage/Hero';
import FeaturedProducts from './components/HomePage/FeaturedProducts';
import SpecialDeals from './components/HomePage/SpecialDeals';
import ProductGrid from './components/Products/ProductGrid';
import ProductsPage from './components/Products/ProductsPage';
import WishlistPage from './components/User/WishlistPage';
import AccountPage from './components/User/AccountPage';
import OrdersPage from './components/User/OrdersPage';
import HistoryPage from './components/User/HistoryPage';
// import CheckoutForm from './components/Checkout/CheckoutForm';
import OneRupeeDeals from './components/Deals/OneRupeeDeals';
import MyOrders from './components/Orders/MyOrders';
import Testimonials from './components/HomePage/Testimonials';
import Newsletter from './components/HomePage/Newsletter';
import CartSidebar from './components/Cart/CartSidebar';
import WhatsAppChat from './components/UI/WhatsAppChat';
import Checkout from './components/Checkout/checkout';
import PaymentRouter from './components/Payment/PaymentRouter';
// PaymentDiagnosticsPanel removed
// StreamlinedCheckout removed - using simple checkout now

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [showCheckout, setShowCheckout] = useState(false);
  // Streamlined checkout removed
  const [checkoutProduct, setCheckoutProduct] = useState<any>(null);

  useEffect(() => {
    // Smooth scroll behavior
    document.documentElement.style.scrollBehavior = 'smooth';
  }, []);

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  // Listen for checkout navigation
  useEffect(() => {
    const handleCheckoutNavigation = () => {
      setShowCheckout(true);
    };

    const handleOrdersNavigation = () => {
      setCurrentPage('orders');
    };

    const handleStreamlinedCheckoutNavigation = (event: any) => {
      setCheckoutProduct(event.detail.product);
      setShowCheckout(true);
    };
    window.addEventListener('navigate-to-checkout', handleCheckoutNavigation);
    window.addEventListener('navigate-to-orders', handleOrdersNavigation);
    window.addEventListener('navigate-to-streamlined-checkout', handleStreamlinedCheckoutNavigation);

    return () => {
      window.removeEventListener('navigate-to-checkout', handleCheckoutNavigation);
      window.removeEventListener('navigate-to-orders', handleOrdersNavigation);
      window.removeEventListener('navigate-to-streamlined-checkout', handleStreamlinedCheckoutNavigation);
    };
  }, []);

  // Remove this old checkout handling since we're using proper routing now

  // Streamlined checkout removed - using simple checkout
  const renderPage = () => {
    switch (currentPage) {
      case 'products':
        return <ProductsPage />;
      case 'wishlist':
        return <WishlistPage />;
      case 'account':
        return <AccountPage />;
      case 'history':
        return <HistoryPage />;
      case 'orders':
        return <OrdersPage />;
      case 'my-orders':
        return <MyOrders />;
      default:
        return (
          <main>
            <Hero onNavigate={handleNavigate} />
            <SpecialDeals />
            <FeaturedProducts onNavigate={handleNavigate} />
            <ProductGrid />
            <OneRupeeDeals />
            <Testimonials />
            <Newsletter />
          </main>
        );
    }
  };

  return (
    <Router>
      <div className="min-h-screen bg-white font-inter">
        <Switch>
          <Route path="/payment/*" component={PaymentRouter} />
          <Route path="/checkout" component={Checkout} />
          <Route path="/payment-success" component={() => <div>Payment Success Page</div>} />
          <Route>
            <Navbar onNavigate={handleNavigate} />
            {renderPage()}
            {currentPage === 'home' && <Footer />}
            <CartSidebar />
            <WhatsAppChat />
          </Route>
        </Switch>
      </div>
    </Router>
  );
}

export default App;