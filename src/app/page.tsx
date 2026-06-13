"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Brain, Cpu, Database, Eye, EyeOff, Key, Mail, Sparkles, User as UserIcon } from "lucide-react";

export default function Home() {
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Tab states
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");

  // Neural Particle Background Animation (Light Theme Colors)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    class Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;

      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.4;
        this.vy = (Math.random() - 0.5) * 0.4;
        this.radius = Math.random() * 2 + 1.5;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > width) this.vx = -this.vx;
        if (this.y < 0 || this.y > height) this.vy = -this.vy;
      }

      draw(c: CanvasRenderingContext2D) {
        c.beginPath();
        c.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        c.fillStyle = "rgba(13, 148, 136, 0.25)";
        c.fill();
      }
    }

    const particles: Particle[] = [];
    const particleCount = Math.min(80, Math.floor((width * height) / 16000));
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }

    let mouse = { x: -1000, y: -1000 };
    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseleave", handleMouseLeave);

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      // Connections between particles
      for (let i = 0; i < particles.length; i++) {
        const p1 = particles[i];
        p1.update();
        p1.draw(ctx);

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(147, 81, 234, ${0.08 * (1 - dist / 130)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }

        // Connection to mouse pointer
        const mouseDist = Math.hypot(p1.x - mouse.x, p1.y - mouse.y);
        if (mouseDist < 180) {
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(13, 148, 136, ${0.18 * (1 - mouseDist / 180)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      animationId = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Quick check for existing session
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      router.push("/dashboard");
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";
    const payload = isLogin 
      ? { email, password } 
      : { email, password, full_name: fullName };

    try {
      const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
      const res = await fetch(`${apiBaseUrl}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Authentication request failed");
      }

      if (isLogin) {
        localStorage.setItem("token", data.access_token);
        router.push("/dashboard");
      } else {
        setIsLogin(true);
        setError("Account created! Please log in.");
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong. Is backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden px-4 py-8">
      {/* Light-theme subtle background glows */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <canvas ref={canvasRef} className="w-full h-full block" />
        <div className="absolute inset-0 purple-radial-glow opacity-80" />
        <div className="absolute inset-0 blue-radial-glow opacity-60" />
      </div>

      {/* Main Content Grid */}
      <div className="grid md:grid-cols-12 max-w-6xl w-full gap-12 items-center z-10 my-6">
        
        {/* Left Side: Product Intro */}
        <div className="md:col-span-7 flex flex-col justify-center space-y-6 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/60 border border-white/80 shadow-[0_2px_8px_rgba(0,0,0,0.02)] w-fit backdrop-blur-md">
            <Sparkles className="w-4 h-4 text-[#0d9488]" />
            <span className="text-xs font-semibold uppercase tracking-wider text-[#0d9488]">Next-Gen Cognitive OS</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight font-display bg-clip-text text-transparent bg-gradient-to-r from-slate-900 via-slate-800 to-[#9333ea] leading-tight">
            Compress Information. <br />
            <span className="text-[#0d9488] text-glow-blue">Expand Understanding.</span>
          </h1>

          <p className="text-slate-600 text-lg max-w-xl leading-relaxed">
            The Thought Compression Engine converts raw document texts and PDFs into structured conceptual networks, semantic search indices, and connected visual knowledge graphs.
          </p>

          <div className="grid grid-cols-3 gap-4 max-w-md pt-4">
            <div className="bg-white/60 backdrop-blur-md border border-white/80 p-4 rounded-2xl flex flex-col items-center text-center space-y-2 shadow-[0_4px_16px_rgba(0,0,0,0.02)]">
              <Brain className="w-6 h-6 text-[#9333ea]" />
              <span className="text-xs text-slate-800 font-bold">Mental Palace</span>
            </div>
            <div className="bg-white/60 backdrop-blur-md border border-white/80 p-4 rounded-2xl flex flex-col items-center text-center space-y-2 shadow-[0_4px_16px_rgba(0,0,0,0.02)]">
              <Cpu className="w-6 h-6 text-[#0d9488]" />
              <span className="text-xs text-slate-800 font-bold">Neural Graphs</span>
            </div>
            <div className="bg-white/60 backdrop-blur-md border border-white/80 p-4 rounded-2xl flex flex-col items-center text-center space-y-2 shadow-[0_4px_16px_rgba(0,0,0,0.02)]">
              <Database className="w-6 h-6 text-[#06b6d4]" />
              <span className="text-xs text-slate-800 font-bold">Insight Engine</span>
            </div>
          </div>
        </div>

        {/* Right Side: Auth Box */}
        <div className="md:col-span-5 w-full">
          <div className="glass-panel p-8 max-w-md mx-auto shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-white/90 relative bg-white/70 backdrop-blur-2xl rounded-[24px]">
            
            {/* Toggle header */}
            <div className="flex rounded-xl bg-slate-100/60 p-1 mb-8 border border-black/[0.03]">
              <button
                type="button"
                onClick={() => { setIsLogin(true); setError(null); }}
                className={`flex-1 text-center py-2.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  isLogin 
                    ? "bg-white text-slate-900 border border-black/[0.05] shadow-[0_2px_8px_rgba(0,0,0,0.04)]" 
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setIsLogin(false); setError(null); }}
                className={`flex-1 text-center py-2.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  !isLogin 
                    ? "bg-white text-slate-900 border border-black/[0.05] shadow-[0_2px_8px_rgba(0,0,0,0.04)]" 
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                Sign Up
              </button>
            </div>

            {/* Notifications */}
            {error && (
              <div className={`p-4 mb-6 rounded-xl text-xs border font-medium ${
                error.includes("created") || error.includes("success")
                  ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600"
                  : "bg-red-500/10 border-red-500/20 text-red-600"
              }`}>
                {error}
              </div>
            )}

            {/* Auth Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              
              {/* Name (Sign Up Only) */}
              {!isLogin && (
                <div className="space-y-1.5 text-left">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block pl-1">Full Name</label>
                  <div className="relative">
                    <UserIcon className="absolute left-3 top-3 h-4.5 w-4.5 text-slate-400" />
                    <input
                      type="text"
                      required
                      placeholder="Jane Doe"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-white/50 border border-slate-200/80 rounded-xl py-2.5 pl-10 pr-4 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0d9488] focus:ring-1 focus:ring-[#0d9488] transition-all text-xs font-medium"
                    />
                  </div>
                </div>
              )}

              {/* Email */}
              <div className="space-y-1.5 text-left">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block pl-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    placeholder="you@domain.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white/50 border border-slate-200/80 rounded-xl py-2.5 pl-10 pr-4 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0d9488] focus:ring-1 focus:ring-[#0d9488] transition-all text-xs font-medium"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5 text-left">
                <div className="flex justify-between items-center pl-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Password</label>
                  {isLogin && (
                    <a href="#" className="text-[10px] font-bold text-slate-400 hover:text-[#0d9488] transition-all">Forgot?</a>
                  )}
                </div>
                <div className="relative">
                  <Key className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-white/50 border border-slate-200/80 rounded-xl py-2.5 pl-10 pr-10 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0d9488] focus:ring-1 focus:ring-[#0d9488] transition-all text-xs font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 transition-all focus:outline-none cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full btn-cyber-primary text-xs flex items-center justify-center py-3.5 mt-2 rounded-xl transition-all cursor-pointer font-bold uppercase tracking-wider"
              >
                {loading ? (
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : isLogin ? (
                  "Initiate Cognitive OS"
                ) : (
                  "Create AI Account"
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
