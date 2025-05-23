import AuthForm from '@/components/auth/AuthForm';
import { handleLogin } from '@/actions/auth';

export default function LoginPage() {
  return <AuthForm mode="login" action={handleLogin} onSuccessRedirect="/dashboard" />;
}
