import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/UI/card";
import { Button } from "@/components/UI/button";
import { CheckCircle, Package, Truck, ArrowRight } from "lucide-react";

export default function PaymentSuccess() {
  const [, setLocation] = useLocation();
  const [orderId, setOrderId] = useState<string>("");

  useEffect(() => {
    // Get order ID from URL params
    const urlParams = new URLSearchParams(window.location.search);
    const orderIdParam = urlParams.get('orderId');
    if (orderIdParam) {
      setOrderId(orderIdParam);
    }
  }, []);

  const handleContinueShopping = () => {
    setLocation('/');
  };

  const handleViewOrders = () => {
    setLocation('/orders');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <CardContent className="p-8 text-center">
          {/* Success Icon */}
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>

          {/* Success Message */}
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Payment Successful!
          </h1>
          <p className="text-gray-600 mb-6">
            Your order has been placed successfully and you'll receive a confirmation email shortly.
          </p>

          {/* Order Details */}
          {orderId && (
            <div className="bg-gray-50 p-4 rounded-lg mb-6">
              <p className="text-sm text-gray-500 mb-1">Order ID</p>
              <p className="font-mono text-sm text-gray-900 break-all">
                {orderId}
              </p>
            </div>
          )}

          {/* Next Steps */}
          <div className="space-y-3 mb-6">
            <div className="flex items-center text-sm text-gray-600">
              <Package className="h-4 w-4 mr-2 text-green-600" />
              Your order is being processed
            </div>
            <div className="flex items-center text-sm text-gray-600">
              <Truck className="h-4 w-4 mr-2 text-gray-400" />
              Estimated delivery in 3-5 business days
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button 
              onClick={handleViewOrders}
              className="w-full bg-primary hover:bg-primary/90"
            >
              View My Orders
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
            <Button 
              onClick={handleContinueShopping}
              variant="outline"
              className="w-full"
            >
              Continue Shopping
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}