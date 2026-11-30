import { Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useState } from "react";
import { Helmet } from "react-helmet-async";
import userIcon from "@/assets/user.svg";
import { useDispatch, useSelector } from "react-redux";
import { loginUser } from "@/redux/authSlice";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showpassword, setShowpassword] = useState(false);
  const navigate = useNavigate();

  const dispatch = useDispatch();
  const isSubmitting = useSelector((state) => state.auth.status === "loading");

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      await dispatch(loginUser({ email, password })).unwrap();
      toast.success("Login successful", { position: "top-center" });
      navigate("/");
    } catch (error) {
      toast.error(typeof error === "string" ? error : "Login failed", {
        position: "top-center",
      });
    }
  };

  return (
    <>
      <Helmet>
        <title>Login</title>
        <link rel="icon" href={userIcon} />
      </Helmet>
      <section className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-6 py-12">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-2 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-black text-xl font-bold text-white">
              G8
            </div>

            <h1 className="text-3xl font-bold">Welcome Back</h1>

            <p className="text-muted-foreground">Login to continue shopping.</p>
          </CardHeader>

          <CardContent>
            <form className="space-y-6" onSubmit={handleSubmit}>
              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>

                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                  }}
                />
              </div>

              {/* Password */}
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>

                <div className="relative">
                  <Input
                    id="password"
                    type={showpassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />

                  <button
                    type="button"
                    onClick={() => setShowpassword(!showpassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  >
                    {showpassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Remember Me */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Checkbox id="remember" />

                  <Label htmlFor="remember" className="font-normal">
                    Remember Me
                  </Label>
                </div>

                <Link
                  to="/forgot-password"
                  className="text-sm text-primary hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>

              {/* Login Button */}
              <Button
                type="submit"
                className="w-full"
                disabled={!email || !password || isSubmitting}
              >
                {isSubmitting ? "Logging in..." : "Login"}
              </Button>

              {/* Signup */}
              <p className="text-center text-sm text-muted-foreground">
                Don't have an account?{" "}
                <Link
                  to="/signup"
                  className="font-medium text-primary hover:underline"
                >
                  Sign Up
                </Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </section>
    </>
  );
}
