import AuthLayout from "../../components/auth/AuthLayout";
import LoginForm from "../../components/auth/LoginForm";
import "../../components/auth/Auth.css";

export default function Login() {
  return (
    <AuthLayout
      title="Selamat datang kembali"
      description="Masuk untuk melanjutkan monitoring dan pengelolaan proyek."
      footerText="Belum memiliki akun?"
      footerLinkText="Daftar"
      footerLinkTo="/register"
    >
      <LoginForm />
    </AuthLayout>
  );
}
