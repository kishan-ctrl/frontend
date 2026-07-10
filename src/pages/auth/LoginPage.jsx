import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useLoginMutation } from '../../features/auth/authApi';
import { useSelector } from 'react-redux';
import { selectIsAuth, selectUserRole } from '../../features/auth/authSlice';
import toast from 'react-hot-toast';
import { Loader2, LogIn, Eye, EyeOff } from 'lucide-react';

const schema = z.object({
  email: z.string().email('Valid email required'),
  password: z.string().min(1, 'Password required'),
});

const ROLE_REDIRECT = {
  super_admin: '/dashboard',
  admin: '/dashboard',
  manager: '/dashboard',
  cashier: '/pos',
  kitchen: '/kitchen',
  waiter: '/waiter',
};

const DEMO_ROLES = [
  { name: 'Super Admin',  email: 'superadmin@pos.com',  password: 'SuperAdmin@123' },
  { name: 'Admin',        email: 'admin@pos.com',        password: 'Admin@123' },
  { name: 'Manager',      email: 'manager@pos.com',      password: 'manager@123' },
  { name: 'Cashier',      email: 'cashier@pos.com',      password: 'cashier@123' },
  { name: 'Kitchen',      email: 'kitchen@pos.com',      password: 'Kitchen@123' },
  { name: 'Waiter',       email: 'testwaiter5@pos.com',  password: 'waiter5@123' },
  
];

const LoginPage = () => {
  const navigate = useNavigate();
  const isAuth   = useSelector(selectIsAuth);
  const roleType = useSelector(selectUserRole);
  const [login, { isLoading }] = useLoginMutation();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (isAuth && roleType) {
      const path = ROLE_REDIRECT[roleType.toLowerCase()] || '/dashboard';
      navigate(path, { replace: true });
    }
  }, [isAuth, roleType, navigate]);

  const onSubmit = async (data) => {
    try {
      const result = await login(data).unwrap();
      toast.success('Welcome back!');
      if (result?.user?.role) {
        const path = ROLE_REDIRECT[result.user.role.toLowerCase()] || '/dashboard';
        navigate(path, { replace: true });
      }
    } catch (err) {
      toast.error(err?.data?.message || 'Login failed');
    }
  };

  const fillRole = (email, password) => {
    setValue('email', email, { shouldValidate: true });
    setValue('password', password, { shouldValidate: true });
  };

  return (
    <div className="min-h-screen bg-[#1a2035] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-[480px]">

        {/* Logo */}
        <div className="flex items-center gap-3 mb-7">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-xl">
            🍴
          </div>
          <span className="text-white text-xl font-bold tracking-tight">Restaurant</span>
        </div>

        {/* Heading */}
        <h1 className="text-[26px] font-bold text-white mb-1">Welcome to Restaurant</h1>
        <p className="text-sm text-slate-400 mb-6">Welcome back! Sign in to access Restaurant.</p>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">

          {/* Email */}
          <div>
            <input
              {...register('email')}
              type="text"
              placeholder="Email/Username"
              className={`w-full px-4 py-3.5 rounded-xl bg-[#243049] border text-white text-sm placeholder-slate-500 outline-none transition-colors
                ${errors.email
                  ? 'border-red-500 focus:border-red-500'
                  : 'border-[#2d3a52] focus:border-amber-400'
                }`}
            />
            {errors.email && (
              <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <div className="relative">
              <input
                {...register('password')}
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                className={`w-full px-4 py-3.5 pr-12 rounded-xl bg-[#243049] border text-white text-sm placeholder-slate-500 outline-none transition-colors
                  ${errors.password
                    ? 'border-red-500 focus:border-red-500'
                    : 'border-[#2d3a52] focus:border-amber-400'
                  }`}
              />
              <button
                type="button"
                tabIndex={-1}
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs text-red-400 mt-1">{errors.password.message}</p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 mt-1 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-[#1a2035] font-bold text-base flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              'Login'
            )}
          </button>
        </form>

        {/* Demo Roles Section */}
        <p className="text-[13px] font-bold text-amber-400 mt-6 mb-2">
          Login As User (For Demo Only)
        </p>

        <div className="divide-y divide-dashed divide-[#2d3a52]">
          {DEMO_ROLES.map((role) => (
            <div
              key={role.name}
              className="flex items-center justify-between py-3"
            >
              <span className="text-sm text-slate-300">{role.name}</span>
              <button
                type="button"
                onClick={() => fillRole(role.email, role.password)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1e2d45] border border-[#2d3a52] text-slate-300 text-[13px] font-medium hover:border-amber-400 hover:text-amber-400 hover:bg-[#243049] transition-all"
              >
                <LogIn size={14} />
                Login
              </button>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};

export default LoginPage;