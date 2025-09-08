import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Eye, EyeOff, User, Mail, Lock } from 'lucide-react';
import { ZenButton } from '../shared/ZenButton';
import { useUserStore } from '../../stores/userStore';
import { Link, useNavigate } from 'react-router-dom';

const registerSchema = z.object({
  username: z.string()
    .min(3, 'Username deve essere almeno 3 caratteri')
    .max(20, 'Username non può superare 20 caratteri'),
  email: z.string()
    .email('Email non valida')
    .min(1, 'Email richiesta'),
  password: z.string()
    .min(6, 'Password deve essere almeno 6 caratteri')
    .max(50, 'Password troppo lunga'),
  confirmPassword: z.string()
}).refine(data => data.password === data.confirmPassword, {
  message: 'Le password non coincidono',
  path: ['confirmPassword']
});

type RegisterFormData = z.infer<typeof registerSchema>;

export const RegisterForm: React.FC = () => {
  const [showPassword, setShowPassword] = React.useState(false);
  const [registrationError, setRegistrationError] = React.useState<string | null>(null);
  const { registerUser } = useUserStore();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema)
  });

  const password = watch('password', '');

  const getPasswordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= 6) strength++;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    return strength;
  };

  const passwordStrength = getPasswordStrength(password);

  const onSubmit = async (data: RegisterFormData) => {
    try {
      const newUser = await setUser({
        username: data.username,
        email: data.email,
        avatar: '🧘‍♂️'
      });
      
      navigate('/dashboard');
    } catch (error) {
      // Gestisci errore di registrazione
      console.error('Errore durante la registrazione:', error);
      // Potresti aggiungere uno stato per mostrare l'errore all'utente
    }
  };

  const onSubmit = async (data: RegisterFormData) => {
    try {
      setRegistrationError(null);
      
      await registerUser({
      username: data.username,
      email: data.email,
        avatar: '🧘‍♂️'
      });
      
    navigate('/dashboard');
    } catch (error) {
      setRegistrationError(error instanceof Error ? error.message : 'Errore durante la registrazione');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Username */}
      <div>
        <label htmlFor="username" className="block text-sm font-medium text-slate-700">
          Nome Utente
        </label>
        <div className="mt-1 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <User className="h-5 w-5 text-slate-400" />
          </div>
          <input
            {...register('username')}
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500"
            placeholder="Scegli il tuo nome zen"
          />
        </div>
        {errors.username && (
          <p className="mt-1 text-sm text-red-600">{errors.username.message}</p>
        )}
      </div>

      {/* Email */}
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-slate-700">
          Email
        </label>
        <div className="mt-1 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Mail className="h-5 w-5 text-slate-400" />
          </div>
          <input
            {...register('email')}
            type="email"
            className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500"
            placeholder="Per insights sereni sui tuoi investimenti"
          />
        </div>
        {errors.email && (
          <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
        )}
      </div>

      {/* Password */}
      <div>
        <label htmlFor="password" className="block text-sm font-medium text-slate-700">
          Password
        </label>
        <div className="mt-1 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Lock className="h-5 w-5 text-slate-400" />
          </div>
          <input
            {...register('password')}
            type={showPassword ? 'text' : 'password'}
            className="block w-full pl-10 pr-10 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500"
            placeholder="Crea una password sicura"
          />
          <button
            type="button"
            className="absolute inset-y-0 right-0 pr-3 flex items-center"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? (
              <EyeOff className="h-5 w-5 text-slate-400 hover:text-slate-600" />
            ) : (
              <Eye className="h-5 w-5 text-slate-400 hover:text-slate-600" />
            )}
          </button>
        </div>
        
        {/* Password Strength */}
        {password && (
          <div className="mt-2">
            <div className="flex space-x-1">
              {[1, 2, 3, 4, 5].map(level => (
                <div
                  key={level}
                  className={`h-1 flex-1 rounded ${
                    level <= passwordStrength
                      ? level <= 2
                        ? 'bg-red-500'
                        : level <= 3
                        ? 'bg-yellow-500'
                        : 'bg-emerald-500'
                      : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>
            <p className="text-xs text-slate-600 mt-1">
              {passwordStrength <= 2 && 'Password debole'}
              {passwordStrength === 3 && 'Password media'}
              {passwordStrength >= 4 && 'Password forte'}
            </p>
          </div>
        )}
        
        {errors.password && (
          <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
        )}
      </div>

      {/* Confirm Password */}
      <div>
        <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-700">
          Conferma Password
        </label>
        <div className="mt-1 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Lock className="h-5 w-5 text-slate-400" />
          </div>
          <input
            {...register('confirmPassword')}
            type="password"
            className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500"
            placeholder="Ripeti la password"
          />
        </div>
        {errors.confirmPassword && (
          <p className="mt-1 text-sm text-red-600">{errors.confirmPassword.message}</p>
        )}
      </div>

      {/* Registration Error */}
      {registrationError && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 border border-red-200 rounded-lg p-3"
        >
          <p className="text-sm text-red-700">
            {registrationError}
          </p>
        </motion.div>
      )}

      {/* Submit */}
      <ZenButton
        type="submit"
        variant="primary"
        size="lg"
        disabled={isSubmitting}
        className="w-full"
      >
        {isSubmitting ? 'Creando il tuo spazio zen...' : 'Inizia il Tuo Percorso di Equilibrio'}
      </ZenButton>

      {/* Login Link */}
      <div className="text-center">
        <p className="text-sm text-slate-600">
          Hai già un account?{' '}
          <Link 
            to="/login" 
            className="font-medium text-emerald-600 hover:text-emerald-500 transition-colors duration-200"
          >
            Entra nel tuo spazio zen
          </Link>
        </p>
      </div>
    </form>
  );
};