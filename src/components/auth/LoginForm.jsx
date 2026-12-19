
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    setNotice(
      "Autentikasi belum dihubungkan ke backend. Belum ada proses login yang dijalankan."
    );
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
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
          autoComplete="username"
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
            placeholder="Masukkan kata sandi"
            autoComplete="current-password"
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

      {notice && (
        <p className="auth-notice" role="status">
          {notice}
        </p>
      )}

      <button className="auth-submit" type="submit">
        Masuk
      </button>
    </form>
  );
}
