"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import Cookies from "js-cookie";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await axios.post("/api/auth/login", {
        email,
        password,
      });

      if (response.data.success) {
        // Token ko cookie mein save kar rahe hain taake middleware read kar sake
        Cookies.set("token", response.data.token, { expires: 1 }); // 1 day expiry
        router.push("/dashboard");
      }
    } catch (err) {
      setError(
        err.response?.data?.error || "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 font-sans">
      <Card className="w-full max-w-md shadow-2xl border border-gray-200/60 bg-white rounded-2xl overflow-hidden">
        <CardHeader className="space-y-3 text-center pb-8 pt-10">
          <CardTitle className="text-3xl font-extrabold tracking-tight text-gray-900">
            Welcome back
          </CardTitle>
          <CardDescription className="text-gray-500 font-medium">
            Sign in to your CRM workspace
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6 px-8 pb-10">
          <form className="space-y-5" onSubmit={handleLogin}>
            {/* Error Message Display */}
            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-medium text-center">
                {error}
              </div>
            )}

            <div className="space-y-2.5">
              <label
                htmlFor="email"
                className="text-sm font-semibold text-gray-700"
              >
                Email address
              </label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@nexus.com"
                className="w-full h-11 bg-gray-50/50 border-gray-200 focus:border-gray-400 focus:ring-gray-400 transition-all rounded-lg"
                required
              />
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="text-sm font-semibold text-gray-700"
                >
                  Password
                </label>
              </div>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full h-11 bg-gray-50/50 border-gray-200 focus:border-gray-400 focus:ring-gray-400 transition-all rounded-lg"
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-gray-900 hover:bg-gray-800 text-white font-medium rounded-lg transition-all mt-4 shadow-md disabled:opacity-70"
            >
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
