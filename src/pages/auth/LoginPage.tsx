import LoginForm from "@/features/auth/components/LoginForm";
import AuthLayout from "@/layouts/AuthLayout";

const Login = () => {
  return (
    <AuthLayout
      variant="login"
      title="Tu salud,"
      highlightedTitle="más cerca de vos."
      description="
        Encontrá los medicamentos que necesitás,
        compará precios estimados y descubrí
        farmacias cerca tuyo.
      "
    >
      <LoginForm />
    </AuthLayout>
  );
};

export default Login;
