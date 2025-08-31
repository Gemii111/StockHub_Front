import { useState } from 'react';
import { Header } from '@/components/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/hooks/useLanguage';
import { goApi, GO_BACKEND_URL } from '@/lib/api';
import { useLocation } from 'wouter';
import { AuthModal } from '@/components/AuthModal';
import { SearchableSelect } from '@/components/SearchableSelect';
import { countries } from '@/data/countries';
import { useAuth } from '@/hooks/useAuth';
import { 
  User, 
  Mail, 
  Lock, 
  Calendar, 
  MapPin, 
  Phone, 
  Sparkles, 
  ArrowRight,
  Building2,
  Shield,
  CheckCircle
} from 'lucide-react';

export default function SignupPage() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const { login: authLogin } = useAuth();
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    age: '',
    gender: '',
    country: '',
    mobileNumber: '',
  });

  // Transform countries data for the searchable select
  const countryOptions = countries.map(country => ({
    value: country.code,
    label: country.name,
    flag: country.flag,
    phoneCode: country.phoneCode
  }));

  // Get phone code for selected country
  const selectedCountry = countries.find(c => c.code === form.country);
  const phoneCode = selectedCountry?.phoneCode || '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
          // Validate required fields
      if (!form.firstName || !form.lastName || !form.email || !form.password || !form.age || !form.gender || !form.country || !form.mobileNumber) {
        toast({
          title: 'Missing required fields',
          description: 'Please fill in all required fields.',
          variant: 'destructive'
        });
        setIsLoading(false);
        return;
      }
      
      // Validate age is within int8 range (-128 to 127)
      const ageNum = Number(form.age);
      if (ageNum < 1 || ageNum > 127) {
        toast({
          title: 'Invalid age',
          description: 'Age must be between 1 and 127.',
          variant: 'destructive'
        });
        setIsLoading(false);
        return;
      }
    
    console.log('Starting signup process...');
    console.log('Form data:', form);
    console.log('GO_BACKEND_URL:', GO_BACKEND_URL);
    
    try {
      // Create account
      console.log('Calling goApi.signup...');
      const signupData = {
        email: form.email,
        password: form.password,
        firstName: form.firstName,
        lastName: form.lastName,
        age: ageNum,
        gender: form.gender,
        country: form.country,
        mobileNumber: form.mobileNumber,
        userName: form.email, // Add userName field
        holdings: [],
      };
      console.log('Signup data being sent:', JSON.stringify(signupData, null, 2));
      
      const signupResult = await goApi.signup(signupData);
      console.log('Signup successful:', signupResult);

      // Silent login immediately after signup
      console.log('Calling goApi.login...');
      
      // Add a small delay to ensure database transaction is committed
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const loginData = { email: form.email, password: form.password };
      console.log('Login data being sent:', JSON.stringify(loginData, null, 2));
      
      const loginResp = await goApi.login(loginData);
      console.log('Login successful:', loginResp);
      
      // Create broker data from login response
      const brokerData = {
        UserName: form.email,
        Password: form.password,
        Salt: '',
        Email: form.email,
        FirstName: form.firstName,
        LastName: form.lastName,
        Age: Number(form.age),
        Gender: form.gender,
        Country: form.country,
        MobileNumber: form.mobileNumber,
        TotalInvestment: 0,
        Holdings: []
      };
      
      console.log('Broker data created from form:', brokerData);
      
      authLogin(loginResp.access_token, loginResp.refresh_token, brokerData);

      // Success toast and redirect to holdings page
      toast({ 
        title: 'Account created', 
        description: 'Now you can start trading.' 
      });
      
      console.log('Redirecting to holdings-setup...');
      setLocation('/holdings-setup');
    } catch (error) {
      console.error('Signup error details:', error);
      
      let errorMessage = 'Please try again.';
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      // Show the actual error message to help with debugging
      
      toast({ 
        title: 'Signup failed', 
        description: errorMessage, 
        variant: 'destructive' 
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-blue-50 to-purple-50 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-emerald-200/30 to-blue-200/30 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-purple-200/30 to-pink-200/30 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-blue-200/20 to-emerald-200/20 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>

      <Header onAuthModalOpen={() => setShowLoginModal(true)} />
      
      <div className="relative z-10 container mx-auto px-4 py-12 max-w-4xl">
        {/* Step indicator */}
        <div className="flex items-center justify-center mb-6">
          <div className="w-full max-w-md">
            <div className="flex items-center justify-between text-sm font-medium text-gray-700 mb-2">
              <span>Step 1 of 2</span>
              <span>Create Account</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div className="h-full w-1/2 bg-gradient-to-r from-emerald-500 to-blue-600 animate-[pulse_2s_ease-in-out_infinite]"></div>
            </div>
          </div>
        </div>

        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-full mb-6 shadow-lg animate-bounce">
            <Sparkles className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-emerald-600 via-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            Join the Future of Trading
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Create your account and continue to add your first holding
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Form */}
          <Card className="backdrop-blur-sm bg-white/80 border-0 shadow-2xl">
            <CardHeader className="text-center pb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-full mb-4">
                <Building2 className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-2xl font-bold text-gray-900">Create Account</CardTitle>
              <CardDescription className="text-gray-600">
                Fill in your details to get started
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Name Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName" className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                      <User className="w-4 h-4 text-emerald-600" />
                      <span>First Name</span>
                    </Label>
                    <Input 
                      id="firstName" 
                      value={form.firstName} 
                      onChange={(e) => setForm({ ...form, firstName: e.target.value })} 
                      className="border-gray-200 focus:border-emerald-500 focus:ring-emerald-500 transition-colors duration-200"
                      placeholder="Enter your first name"
                      required 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName" className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                      <User className="w-4 h-4 text-emerald-600" />
                      <span>Last Name</span>
                    </Label>
                    <Input 
                      id="lastName" 
                      value={form.lastName} 
                      onChange={(e) => setForm({ ...form, lastName: e.target.value })} 
                      className="border-gray-200 focus:border-emerald-500 focus:ring-emerald-500 transition-colors duration-200"
                      placeholder="Enter your last name"
                      required 
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <Label htmlFor="email" className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                    <Mail className="w-4 h-4 text-blue-600" />
                    <span>Email Address</span>
                  </Label>
                  <Input 
                    id="email" 
                    type="email" 
                    value={form.email} 
                    onChange={(e) => setForm({ ...form, email: e.target.value })} 
                    className="border-gray-200 focus:border-blue-500 focus:ring-blue-500 transition-colors duration-200"
                    placeholder="Enter your email address"
                    required 
                  />
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <Label htmlFor="password" className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                    <Lock className="w-4 h-4 text-purple-600" />
                    <span>Password</span>
                  </Label>
                  <Input 
                    id="password" 
                    type="password" 
                    value={form.password} 
                    onChange={(e) => setForm({ ...form, password: e.target.value })} 
                    className="border-gray-200 focus:border-purple-500 focus:ring-purple-500 transition-colors duration-200"
                    placeholder="Create a strong password"
                    required 
                  />
                </div>

                {/* Age and Gender */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="age" className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                      <Calendar className="w-4 h-4 text-emerald-600" />
                      <span>Age</span>
                    </Label>
                    <Input 
                      id="age" 
                      type="number" 
                      value={form.age}
                      onChange={(e) => setForm({ ...form, age: e.target.value })} 
                      className="border-gray-200 focus:border-emerald-500 focus:ring-emerald-500 transition-colors duration-200"
                      placeholder="Enter your age"
                      min="18"
                      max="120"
                      required 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gender" className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                      <User className="w-4 h-4 text-blue-600" />
                      <span>Gender</span>
                    </Label>
                    <select
                      id="gender"
                      className="w-full border border-gray-200 rounded-lg px-3 py-3 text-gray-900 focus:border-blue-500 focus:ring-blue-500 transition-colors duration-200"
                      value={form.gender}
                      onChange={(e) => setForm({ ...form, gender: e.target.value })}
                      required
                    >
                      <option value="">Select gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                {/* Country */}
                <SearchableSelect
                  label="Country"
                  placeholder="Select your country"
                  options={countryOptions}
                  value={form.country}
                  onChange={(value) => setForm({ ...form, country: value })}
                />

                {/* Phone Number */}
                <div className="space-y-2">
                  <Label htmlFor="mobileNumber" className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                    <Phone className="w-4 h-4 text-purple-600" />
                    <span>Mobile Number</span>
                  </Label>
                  <div className="flex space-x-2">
                    <div className="flex-shrink-0 w-24 bg-gray-50 border border-gray-200 rounded-lg px-3 py-3 text-center text-sm font-medium text-gray-700">
                      {phoneCode || '+XX'}
                    </div>
                    <Input 
                      id="mobileNumber" 
                      value={form.mobileNumber}
                      onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })} 
                      className="flex-1 border-gray-200 focus:border-purple-500 focus:ring-purple-500 transition-colors duration-200"
                      placeholder="Enter mobile number"
                      required 
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <Button 
                  type="submit" 
                  className="w-full bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-700 hover:to-blue-700 text-white py-4 text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105" 
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Creating Account...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center space-x-2">
                      <span>Create Account</span>
                      <ArrowRight className="w-5 h-5" />
                    </div>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Right Column - Features */}
          <div className="space-y-6">
            <Card className="backdrop-blur-sm bg-white/80 border-0 shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2 text-xl font-bold text-gray-900">
                  <Shield className="w-6 h-6 text-emerald-600" />
                  <span>Why Choose Us?</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-gray-900">Secure & Reliable</h4>
                    <p className="text-sm text-gray-600">Bank-level security for your investments</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-gray-900">Global Markets</h4>
                    <p className="text-sm text-gray-600">Access to markets worldwide</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-gray-900">Real-time Data</h4>
                    <p className="text-sm text-gray-600">Live market updates and analytics</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-gray-900">24/7 Support</h4>
                    <p className="text-sm text-gray-600">Round-the-clock customer assistance</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="backdrop-blur-sm bg-gradient-to-br from-emerald-500/10 to-blue-500/10 border-0 shadow-xl">
              <CardContent className="p-6 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-full mb-4">
                  <User className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Already have an account?</h3>
                <p className="text-gray-600 mb-4">Sign in to access your portfolio and continue trading</p>
                <Button 
                  onClick={() => setShowLoginModal(true)}
                  variant="outline" 
                  className="w-full border-emerald-500 text-emerald-600 hover:bg-emerald-50 transition-colors duration-200"
                >
                  Sign In
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Login Modal */}
      <AuthModal 
        open={showLoginModal} 
        onOpenChange={setShowLoginModal} 
      />
    </div>
  );
}


