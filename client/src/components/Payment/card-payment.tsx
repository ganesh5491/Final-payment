import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/UI/card";
import { Button } from "@/components/UI/button";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Loader2, CreditCard, ArrowLeft, Shield, Lock } from "lucide-react";

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function CardPayment() {
  const [, setLocation] = useLocation();
  const [paymentData, setPaymentData] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    // Get payment data from sessionStorage
    const storedData = sessionStorage.getItem('paymentOrderData');
    if (!storedData) {
      toast({
        title: "Error",
        description: "No payment data found. Please start checkout again.",
        variant: "destructive",
      });
      setLocation('/checkout');
      return;
    }

    const data = JSON.parse(storedData);
    setPaymentData(data);
    
    // Auto-initiate card payment after component mounts
    if (data.razorpayOrder) {
      setTimeout(() => {
        openRazorpayCardCheckout(data.razorpayOrder, data.orderId, data.billingAddress);
      }, 1000);
    }
  }, [setLocation, toast]);

  const verifyPaymentMutation = useMutation({
    mutationFn: async (paymentData: any) => {
      const response = await apiRequest("/payment/verify", {
        method: "POST",
        body: JSON.stringify(paymentData),
      });
      return response;
    },
    onSuccess: (data) => {
      if (data.success) {
        // Clear payment data
        sessionStorage.removeItem('paymentOrderData');
        // Navigate to success page
        setLocation(`/payment-success?orderId=${paymentData.orderId}`);
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Payment verification failed. Please try again.",
        variant: "destructive",
      });
    }
  });

  const openRazorpayCardCheckout = (razorpayOrder: any, orderId: string, billingAddress: any) => {
    setIsProcessing(false);
    
    const options = {
      key: razorpayOrder.key,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      name: "Your Store",
      description: `Payment for Order ${orderId}`,
      order_id: razorpayOrder.id,
      method: {
        card: true,
        upi: false,
        netbanking: true,
        wallet: true,
        emi: true,
      },
      handler: function (response: any) {
        verifyPaymentMutation.mutate({
          orderId,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature,
          razorpayOrderId: response.razorpay_order_id,
        });
      },
      prefill: {
        name: `${billingAddress.firstName} ${billingAddress.lastName}`,
        email: "customer@example.com",
        contact: billingAddress.phone || "9999999999"
      },
      notes: {
        address: billingAddress.address,
        order_id: orderId,
      },
      theme: {
        color: "#3B82F6"
      },
      modal: {
        ondismiss: function() {
          toast({
            title: "Payment Cancelled",
            description: "Payment process was cancelled. You can try again.",
            variant: "destructive",
          });
          setIsProcessing(false);
        }
      }
    };

    try {
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error("Razorpay error:", error);
      toast({
        title: "Payment Error",
        description: "Unable to open payment gateway. Please try again.",
        variant: "destructive",
      });
      setIsProcessing(false);
    }
  };

  const handleRetryPayment = () => {
    if (paymentData?.razorpayOrder) {
      setIsProcessing(true);
      setTimeout(() => {
        openRazorpayCardCheckout(paymentData.razorpayOrder, paymentData.orderId, paymentData.billingAddress);
      }, 500);
    }
  };

  const goBackToCheckout = () => {
    setLocation('/checkout');
  };

  if (!paymentData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md w-full">
          <CardContent className="p-6 text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
            <p>Loading payment data...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={goBackToCheckout}
              className="mr-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <h1 className="text-xl font-semibold text-gray-900">Card Payment</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-2xl mx-auto px-4 py-8">
        <Card className="max-w-md mx-auto">
          <CardContent className="p-8 text-center">
            {isProcessing ? (
              <>
                <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
                </div>
                
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  Opening Card Payment Gateway
                </h2>
                
                <p className="text-gray-600 mb-6">
                  Please wait while we redirect you to the secure payment gateway...
                </p>

                <div className="bg-blue-50 rounded-lg p-4 mb-6">
                  <div className="flex items-center justify-center mb-2">
                    <Shield className="h-5 w-5 text-blue-600 mr-2" />
                    <span className="text-sm font-medium text-blue-800">Secure Payment</span>
                  </div>
                  <p className="text-xs text-blue-600">
                    Your card details are processed securely by Razorpay
                  </p>
                </div>

                <div className="text-sm text-gray-500 space-y-2">
                  <div className="flex items-center justify-center">
                    <Lock className="h-4 w-4 mr-2" />
                    <span>256-bit SSL Encryption</span>
                  </div>
                  <p>Amount: ₹{paymentData.total}</p>
                  <p>Order ID: {paymentData.orderId}</p>
                </div>
              </>
            ) : (
              <>
                <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CreditCard className="h-10 w-10 text-red-600" />
                </div>
                
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  Payment Gateway Ready
                </h2>
                
                <p className="text-gray-600 mb-6">
                  Click below to open the secure payment gateway for card payment.
                </p>

                <div className="space-y-4">
                  <Button 
                    onClick={handleRetryPayment}
                    disabled={verifyPaymentMutation.isPending}
                    className="w-full bg-blue-600 text-white hover:bg-blue-700"
                    data-testid="button-open-payment-gateway"
                  >
                    {verifyPaymentMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Verifying Payment...
                      </>
                    ) : (
                      <>
                        <CreditCard className="h-4 w-4 mr-2" />
                        Open Payment Gateway
                      </>
                    )}
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    onClick={goBackToCheckout}
                    className="w-full"
                    data-testid="button-back-checkout"
                  >
                    Back to Checkout
                  </Button>
                </div>

                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-900 mb-2">Accepted Cards</h3>
                  <div className="flex justify-center space-x-4 text-2xl">
                    <span className="text-blue-600">💳</span>
                    <span className="text-red-500">💳</span>
                    <span className="text-green-600">💳</span>
                    <span className="text-purple-600">💳</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Visa, Mastercard, American Express, RuPay
                  </p>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}