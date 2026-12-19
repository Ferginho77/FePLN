
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function RegisterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    if (password.length < 8) {
      setNotice("Kata sandi minimal 8 karakter.");
      return;
    }

    if (password !== confirmPassword) {
      setNotice("Konfirmasi kata sandi belum sama.");
      return;
    }

    setNotice(
      "Validasi formulir selesai. Pendaftaran belum diproses karena backend belum dihubungkan."
    );
  }

  return (
    <form
      className="auth-form auth-register-form"
      onSubmit={handleSubmit}
    >
      <label className="auth-field">
        <span>Nama lengkap</span>

        <input
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setNotice("");
          }}
          placeholder="Masukkan nama lengkap"
          autoComplete="name"
          required
        />
      </label>

      <label className="auth-field">
        <span>Email</span>

        <input
          type="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setNotice("");
          }}
          placeholder="Masukkan email"
          autoComplete="email"
          required
        />
      </label>

      <label className="auth-field">
        <span>Kata sandi</span>

        <div className="auth-password-field">
          <input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setNotice("");
            }}
            placeholder="Minimal 8 karakter"
            autoComplete="new-password"
            minLength={8}
            required
          />

          <button
            type="button"
            onClick={() =>
              setShowPassword((value) => !value)
            }
            aria-label={
              showPassword
                ? "Sembunyikan kata sandi"
                : "Tampilkan kata sandi"
            }
          >
            {showPassword
              ? <EyeOff size={17} />
              : <Eye size={17} />}
          </button>
        </div>
      </label>

      <label className="auth-field">
        <span>Konfirmasi kata sandi</span>

        <input
          type="password"
          value={confirmPassword}
          onChange={(event) => {
            setConfirmPassword(event.target.value);
            setNotice("");
          }}
          placeholder="Ulangi kata sandi"
          autoComplete="new-password"
          required
        />
      </label>

      {notice && (
        <p className="auth-notice" role="status">
          {notice}
        </p>
      )}

      <button className="auth-submit" type="submit">
        Daftar
      </button>
    </form>
  );
}
