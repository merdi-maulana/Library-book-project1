import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import api from "@/api/axios";
import { setCredentials } from "./authSlice";
import { toast } from "sonner";
import logo from "@/assets/svg/Logo_library.svg";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  CardAction,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FiEye, FiEyeOff } from "react-icons/fi";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const loginMutation = useMutation({
    mutationFn: async () => {
      const { data } = await api.post("/auth/login", { email, password });

      return data.data;
    },
    onSuccess: (data) => {
      dispatch(setCredentials({ token: data.token, user: data.user }));
      toast.success("Welcome back, " + data.user.name + " 👋");
      navigate(data.user.role === "ADMIN" ? "/admin" : "/");
    },
    onError: (error: any) => {
      toast.error(error.response.data.message || "Login failed :(");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate();
  };

  return (
    <div className="flex min-h-screen items-center justify-center">
      <Card className="w-full max-w-sm shadow-none border-none">
        <CardHeader className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <img src={logo} alt="logo" className="w-8 h-8" />
            <h2 className="text-2xl font-bold">Booky</h2>
          </div>
          <div className="flex flex-col gap-2">
            <CardTitle className="text-2xl font-bold">Login</CardTitle>
            <CardDescription className="text-sm text-neutral-700 font-semibold">
              Sign in to manage your library account.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <div className="flex flex-col gap-6">
              <div className="grid gap-2">
                <Label htmlFor="email" className="font-bold">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder=""
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12 px-4 py-2"
                />
              </div>
              <div className="grid gap-2">
                <div className="flex items-center">
                  <Label htmlFor="password">Password</Label>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-12 px-4 py-2"
                  />
                  {showPassword ? (
                    <FiEyeOff
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                      onClick={() => setShowPassword(false)}
                    />
                  ) : (
                    <FiEye
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                      onClick={() => setShowPassword(true)}
                    />
                  )}
                </div>
              </div>
              <Button
                type="submit"
                className="w-full h-12 rounded-full font-bold text-base"
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? "Logging in..." : "Login"}
              </Button>
            </div>
          </form>
        </CardContent>
        <CardFooter className="flex-col gap-2">
          <div className="flex items-center">
            <p className="font-semibold text-sm">Don't have an account?</p>
            <Button
              variant="link"
              className="font-bold text-base pl-1 text-sm"
              onClick={() => navigate("/register")}
            >
              Register
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
