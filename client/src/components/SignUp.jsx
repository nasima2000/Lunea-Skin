
import { Link } from "react-router-dom";
import { useState } from "react";
import { registerUser } from "../services/api";

const SignUp = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const formData = new FormData(event.currentTarget);
    const password = formData.get("password");

    if (password !== formData.get("confirmPassword")) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);

    try {
      const result = await registerUser({
        name: formData.get("name"),
        email: formData.get("email"),
        password,
      });

      setSuccess(result.message || "Account created successfully.");
      event.currentTarget.reset();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#F9F7F2] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#E8DDCC] bg-white p-8 shadow-sm">

        <div className="mb-8 text-center">
          <h1 className="font-serif text-3xl text-[#59634B]">
            Create Account
          </h1>

          <p className="mt-2 text-sm text-[#77736B]">
            Join Lunéa Skin and discover your natural glow.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="mb-2 block text-sm font-medium text-[#514D43]">
              Full Name
            </label>

            <input
              type="text"
              name="name"
              required
              placeholder="Enter your full name"
              className="w-full rounded-lg border border-[#E8DDCC] px-4 py-3 text-sm outline-none transition focus:border-[#879477]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#514D43]">
              Email Address
            </label>

            <input
              type="email"
              name="email"
              required
              placeholder="Enter your email"
              className="w-full rounded-lg border border-[#E8DDCC] px-4 py-3 text-sm outline-none transition focus:border-[#879477]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#514D43]">
              Password
            </label>

            <input
              type="password"
              name="password"
              required
              minLength="6"
              placeholder="Create a password"
              className="w-full rounded-lg border border-[#E8DDCC] px-4 py-3 text-sm outline-none transition focus:border-[#879477]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#514D43]">
              Confirm Password
            </label>

            <input
              type="password"
              name="confirmPassword"
              required
              minLength="6"
              placeholder="Confirm your password"
              className="w-full rounded-lg border border-[#E8DDCC] px-4 py-3 text-sm outline-none transition focus:border-[#879477]"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-center text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-lg bg-[#68765A] px-4 py-3 text-sm font-medium tracking-wide text-white transition hover:bg-[#566449] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
          </button>

          {success && (
            <div
              role="status"
              className="rounded-xl border border-[#D8DFD0] bg-[#F4F6F0] px-5 py-5 text-center"
            >
              <div className="mb-3 flex justify-center">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E2E9DC] text-xl text-[#68765A]">
                  ✓
                </span>
              </div>

              <h3 className="font-serif text-lg text-[#59634B]">
                Account Created Successfully!
              </h3>
            </div>
          )}

        </form>

        <p className="mt-6 text-center text-sm text-[#77736B]">
          Already have an account?{" "}
          <Link
            to="/loginPage"
            className="font-medium text-[#68765A] underline-offset-4 transition hover:underline"
          >
            Log In
          </Link>
        </p>

      </div>
    </main>
  );
};

export default SignUp;
