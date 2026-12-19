import AuthLayout from "../../components/auth/AuthLayout";
import RegisterForm from "../../components/auth/RegisterForm";
import "../../components/auth/Auth.css";

export default function Register() {
  return (
    <AuthLayout
      title="Buat akun GARIS"
      description="Lengkapi data awal untuk mengajukan akses ke sistem GARIS."
      footerText="Sudah memiliki akun?"
      footerLinkText="Masuk"
      footerLinkTo="/login"
    >
      <RegisterForm />
    </AuthLayout>
  );
}
