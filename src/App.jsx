import RegistrationForm from "./components/RegistrationForm";
import { ToastProvider } from "./components/ToastNotification";

function App() {
  return (
    <ToastProvider>
      <RegistrationForm />
    </ToastProvider>
  );
}

export default App;
