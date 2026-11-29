import RegisterForm from "@/features/auth/components/RegisterForm";
import AuthLayout from "@/layouts/AuthLayout";

const Register = () => {
  return (
    <AuthLayout
      variant="register"
      title="Cuidar tu salud"
      highlightedTitle="empieza acá."
      description="
        Creá tu cuenta y disfrutá de una forma
        más sencilla de encontrar los medicamentos
        que necesitás.
      "
    >
      <RegisterForm />
    </AuthLayout>
  );
};

export default Register;
