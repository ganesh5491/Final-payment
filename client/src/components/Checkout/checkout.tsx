import { useState } from "react";
import { Card, CardContent } from "@/components/UI/card";
import { Button } from "@/components/UI/button";
import { Input } from "@/components/UI/input";
import { Label } from "@/components/UI/label";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { useSelector } from "react-redux";
import { RootState } from "@/store";
import { PaymentMethodSelector } from "@/components/Payment/payment-method-selector";
import { OrderSummary } from "@/components/Payment/order-summary";
import { BillingAddress } from "@/components/Payment/billing-address";
import { Lock, ArrowLeft, Check } from "lucide-react";

interface OrderItem {
  name: string;
  variant?: string;
  quantity: number;
  price: number;
  imageUrl?: string;
}

interface BillingAddressData {
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  pincode: string;
}

// Remove mock data - we'll use cart items from Redux state


export default function Checkout() {
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<"upi" | "qr" | "card" | "cod" | "apps" | null>(null);
  const [billingAddress, setBillingAddress] = useState<BillingAddressData>({
    firstName: "",
    lastName: "",
    address: "",
    city: "",
    pincode: "",
  });
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  // Get cart items from Redux state
  const cartItems = useSelector((state: RootState) => state.cart.items);
  
  // Debug cart items
  console.log('Cart items in checkout:', cartItems);
  console.log('Cart length:', cartItems.length);
  
  // Convert cart items to order items format
  const orderItems: OrderItem[] = cartItems.map(cartItem => ({
    name: cartItem.product.name,
    variant: cartItem.product.category, // Using category as variant for now
    quantity: cartItem.quantity,
    price: Number(cartItem.product.price),
    imageUrl: cartItem.product.images[0] || undefined,
  }));

  const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = Math.round(subtotal * 0.18);
  const codFee = selectedPaymentMethod === "cod" ? 20 : 0;
  const total = subtotal + tax + codFee;

  // Show message if cart is empty
  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-gray-900 mb-4">Your cart is empty</h1>
          <p className="text-gray-600 mb-6">Add some items to your cart to proceed with checkout</p>
          <Button onClick={() => setLocation('/shop')} className="bg-primary hover:bg-primary/90">
            Continue Shopping
          </Button>
        </div>
      </div>
    );
  }

  const createOrderMutation = useMutation({
    mutationFn: async (orderData: any) => {
      const response = await apiRequest("/payment/create-order", {
        method: "POST",
        body: JSON.stringify(orderData),
      });
      return response;
    },
    onSuccess: (data) => {
      if (data.success) {
        // Store payment data in sessionStorage for the payment pages
        const paymentData = {
          orderId: data.orderId,
          total: data.total,
          paymentMethod: selectedPaymentMethod,
          billingAddress,
          subtotal,
          tax,
          razorpayOrder: data.razorpayOrder
        };
        sessionStorage.setItem('paymentOrderData', JSON.stringify(paymentData));
        
        // Redirect based on payment method
        if (selectedPaymentMethod === "cod") {
          setLocation('/payment/cod');
        } else if (selectedPaymentMethod === "upi") {
          setLocation('/payment/upi');
        } else if (selectedPaymentMethod === "qr") {
          setLocation('/payment/qr');
        } else if (selectedPaymentMethod === "apps") {
          setLocation('/payment/apps');
        } else if (selectedPaymentMethod === "card") {
          setLocation('/payment/card');
        }
      } else {
        toast({
          title: "Error",
          description: data.message || "Failed to create order",
          variant: "destructive",
        });
      }
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create order. Please try again.",
        variant: "destructive",
      });
    },
  });


  const validateForm = () => {
    if (orderItems.length === 0) {
      toast({
        title: "Error",
        description: "Your cart is empty. Please add items to cart before checkout.",
        variant: "destructive",
      });
      return false;
    }

    if (!selectedPaymentMethod) {
      toast({
        title: "Error",
        description: "Please select a payment method",
        variant: "destructive",
      });
      return false;
    }

    const requiredFields = ["firstName", "lastName", "address", "city", "pincode"];
    for (const field of requiredFields) {
      if (!billingAddress[field as keyof BillingAddressData]) {
        toast({
          title: "Error",
          description: `Please fill in your ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}`,
          variant: "destructive",
        });
        return false;
      }
    }

    if (billingAddress.pincode.length !== 6) {
      toast({
        title: "Error",
        description: "Please enter a valid 6-digit PIN code",
        variant: "destructive",
      });
      return false;
    }

    return true;
  };

  const handlePlaceOrder = () => {
    if (!validateForm()) return;

    const orderData = {
      paymentMethod: selectedPaymentMethod,
      billingAddress,
      items: orderItems,
      subtotal,
      tax,
    };

    createOrderMutation.mutate(orderData);
  };


  return (
    
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <button className="lg:hidden text-gray-600 hover:text-gray-900">
                <ArrowLeft className="h-5 w-5" />
              </button>
              <h1 className="text-xl font-semibold text-gray-900">Secure Checkout</h1>
            </div>
            <div className="flex items-center space-x-2">
              <Lock className="h-4 w-4 text-green-600" />
              <span className="text-sm text-gray-600">SSL Secured</span>
            </div>
          </div>
        </div>
      </header>

      {/* Progress Indicator */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-center space-x-8">
            <div className="flex items-center text-green-600">
              <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
                <Check className="h-4 w-4" />
              </div>
              <span className="ml-2 text-sm font-medium">Cart</span>
            </div>
            <div className="w-16 h-0.5 bg-green-600"></div>
            <div className="flex items-center text-green-600">
              <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
                <Check className="h-4 w-4" />
              </div>
              <span className="ml-2 text-sm font-medium">Shipping</span>
            </div>
            <div className="w-16 h-0.5 bg-primary"></div>
            <div className="flex items-center text-primary">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white text-sm font-medium">3</div>
              <span className="ml-2 text-sm font-medium">Payment</span>
            </div>
            <div className="w-16 h-0.5 bg-gray-300"></div>
            <div className="flex items-center text-gray-400">
              <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-gray-600 text-sm font-medium">4</div>
              <span className="ml-2 text-sm font-medium">Confirmation</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="lg:grid lg:grid-cols-12 lg:gap-8">
          {/* Payment Form Section */}
          <div className="lg:col-span-7">
            <Card className="shadow-sm border-gray-200">
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-6">Payment Method</h2>
                
                <PaymentMethodSelector
                  selectedMethod={selectedPaymentMethod}
                  onMethodChange={setSelectedPaymentMethod}
                />

                <BillingAddress
                  billingAddress={billingAddress}
                  onAddressChange={setBillingAddress}
                />
              </CardContent>
            </Card>
          </div>

          {/* Order Summary Section */}
          <div className="lg:col-span-5 mt-8 lg:mt-0">
            <OrderSummary
              items={orderItems}
              subtotal={subtotal}
              tax={tax}
              codFee={codFee}
              total={total}
              onPlaceOrder={handlePlaceOrder}
              isLoading={createOrderMutation.isPending}
            />
          </div>
        </div>
      </div>

    </div>
  );
}
