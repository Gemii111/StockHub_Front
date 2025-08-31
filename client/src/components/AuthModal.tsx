import { useState } from 'react';
import { useLocation } from 'wouter';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { ChartLine, X } from 'lucide-react';
import { FaFacebook, FaGoogle } from 'react-icons/fa';
import { useLanguage } from '@/hooks/useLanguage';
import { useAuth } from '@/hooks/useAuth';
import { goApi, GO_BACKEND_URL } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { VisuallyHidden } from '@/components/ui/visually-hidden';

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AuthModal({ open, onOpenChange }: AuthModalProps) {
  const { t } = useLanguage();
  const { login } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const initialForm = {
    email: '',
    password: '',
    rememberMe: false
  };
  const [formData, setFormData] = useState(initialForm);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // First, get the login response with tokens
      const response = await fetch(`${GO_BACKEND_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password
        }),
      });

      if (!response.ok) {
        throw new Error('Login failed');
      }

      const loginResponse = await response.json();

      // Now fetch the broker data using the token
      const brokerResponse = await fetch(`${GO_BACKEND_URL}/broker`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${loginResponse.access_token}`
        },
      });

      if (!brokerResponse.ok) {
        throw new Error('Failed to fetch broker data');
      }

      const brokerData = await brokerResponse.json();

      // Store the tokens and user data
      login(loginResponse.access_token, loginResponse.refresh_token, brokerData);
      
      toast({
        title: "Welcome back!",
        description: `Successfully logged in as ${brokerData.first_name} ${brokerData.last_name}`,
      });
      
      // Close the modal and redirect to dashboard
      onOpenChange(false);
      setLocation('/');
    } catch (error) {
      console.error('Login error:', error);
      toast({
        title: "Error",
        description: "Invalid email or password. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = (provider: 'facebook' | 'google') => {
    // TODO: Implement social login
    toast({
      title: "Not implemented",
      description: `${provider} login is not yet implemented.`,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <VisuallyHidden>
          <DialogTitle>{t('auth.welcome')}</DialogTitle>
        </VisuallyHidden>
        <div className="relative">
          <button
            onClick={() => onOpenChange(false)}
            className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground"
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </button>

          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <ChartLine className="text-white w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">
              {t('auth.welcome')}
            </h2>
            <p className="text-gray-600 mt-2">
              {t('auth.sign_in')}
            </p>
          </div>

          <div className="space-y-4">
            {/* Social Login Buttons */}
            <Button
              type="button"
              variant="outline"
              className="w-full bg-blue-600 text-white border-blue-600 hover:bg-blue-700 hover:border-blue-700"
              onClick={() => handleSocialLogin('facebook')}
            >
              <FaFacebook className="w-4 h-4 mr-2" />
              Continue with Facebook
            </Button>

            <Button
              type="button"
              variant="outline"
              className="w-full bg-red-600 text-white border-red-600 hover:bg-red-700 hover:border-red-700"
              onClick={() => handleSocialLogin('google')}
            >
              <FaGoogle className="w-4 h-4 mr-2" />
              Continue with Google
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <Separator className="w-full" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                  Or continue with email
                </span>
              </div>
            </div>

            {/* Email/Password Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">{t('auth.email')}</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="Enter your email"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">{t('auth.password')}</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Enter your password"
                  required
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="remember"
                    checked={formData.rememberMe}
                    onCheckedChange={(checked) => 
                      setFormData({ ...formData, rememberMe: checked as boolean })
                    }
                  />
                  <Label
                    htmlFor="remember"
                    className="text-sm font-normal"
                  >
                    {t('auth.remember')}
                  </Label>
                </div>
                <Button variant="link" className="px-0 text-primary">
                  {t('auth.forgot')}
                </Button>
              </div>

              <Button type="submit" className="w-full bg-primary hover:bg-primary-dark" disabled={isLoading}>
                {isLoading ? "Signing in..." : "Sign In"}
              </Button>
            </form>

            <div className="text-center">
              <span className="text-sm text-gray-600">{t('auth.no_account')} </span>
              <Button
                variant="link"
                className="px-0 text-primary font-medium"
                onClick={() => {
                  setFormData(initialForm);
                  setIsLoading(false);
                  onOpenChange(false);
                  setLocation('/signup');
                }}
              >
                {t('auth.sign_up')}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
