import AuthForm from '@/components/auth/AuthForm';
import { handleRegister } from '@/actions/auth';

export default function RegisterPage() {
  return <AuthForm mode="register" action={handleRegister} onSuccessRedirect="/dashboard" />;
}
