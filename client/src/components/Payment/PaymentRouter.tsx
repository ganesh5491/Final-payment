import { Route, Switch } from "wouter";
import UPIPayment from "./upi-payment";
import QRPayment from "./qr-payment";
import CardPayment from "./card-payment";
import PaymentApps from "./payment-apps";
import CODConfirmation from "./cod-confirmation";
import PaymentSuccess from "./payment-success";

export default function PaymentRouter() {
  return (
    <Switch>
      <Route path="/payment/upi" component={UPIPayment} />
      <Route path="/payment/qr" component={QRPayment} />
      <Route path="/payment/card" component={CardPayment} />
      <Route path="/payment/apps" component={PaymentApps} />
      <Route path="/payment/cod" component={CODConfirmation} />
      <Route path="/payment-success" component={PaymentSuccess} />
      <Route>404 - Payment page not found</Route>
    </Switch>
  );
}