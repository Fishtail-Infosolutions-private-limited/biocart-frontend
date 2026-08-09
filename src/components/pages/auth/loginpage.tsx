import {
  LoginForm,
  LoginHeader,
  LoginSignInOptions,
} from "@/components/features";

function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <LoginHeader />
      <LoginForm />
      <LoginSignInOptions />
    </div>
  );
}

export default LoginPage;
