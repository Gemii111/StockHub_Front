import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { User, Mail, Building2, Phone, MapPin, Calendar, AlertCircle, CheckCircle, Save } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { useAuth } from '@/hooks/useAuth';
import { Header } from '@/components/Header';
import { AuthModal } from '@/components/AuthModal';
import { useToast } from '@/hooks/use-toast';
import { goApi } from '@/lib/api';

export default function Profile() {
  const { t, language } = useLanguage();
  const { isAuthenticated, user } = useAuth();
  const { toast } = useToast();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.FirstName || '',
    lastName: user?.LastName || '',
    email: user?.Email || '',
    phone: user?.MobileNumber || '',
    address: '',
    country: user?.Country || '',
    gender: user?.Gender || '',
    age: user?.Age || '',
    totalInvestment: user?.TotalInvestment || '',
    holdings: user?.Holdings || [],

  });

  const handleSave = async () => {
    try {
      // Here you would call your Go backend API to update profile
      // Call your Go backend API to update broker profile
      const response = await goApi.updateBroker({
        FirstName: formData.firstName,
        LastName: formData.lastName,
        Email: formData.email,
        MobileNumber: formData.phone,
        Country: formData.country,
        Gender: formData.gender,
        Age: Number(formData.age),
        TotalInvestment: Number(formData.totalInvestment),
        Holdings: formData.holdings,
      });
   
      toast({
        title: "Profile Updated",
        description: "Your profile information has been saved successfully",
        variant: "default",
      });
      setIsEditing(false);
    } catch (error) {
      toast({
        title: "Update Failed",
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    }
  };
  const handleDeleteAccount = async () => {
    if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      try {
        await goApi.deleteBroker();
        toast({
          title: "Account Deleted",
          description: "Your account has been successfully deleted",
        });
        window.location.href = '/';
      } catch (error) {
        toast({
          title: "Delete Failed",
          description: "Failed to delete account. Please try again.",
          variant: "destructive",
        });
      }
    }
  };





  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-900 dark:to-emerald-900">
        <Header onAuthModalOpen={() => setAuthModalOpen(true)} />
        
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto text-center">
            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur border-emerald-100 dark:border-emerald-800">
              <CardHeader>
                <CardTitle className="text-2xl">Profile Management</CardTitle>
                <CardDescription>
                  Manage your account settings and personal information
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Please log in to access your profile settings.
                  </AlertDescription>
                </Alert>
                <Button 
                  onClick={() => setAuthModalOpen(true)}
                  className="w-full bg-emerald-600 hover:bg-emerald-700"
                >
                  Login to Access Profile
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        <AuthModal open={authModalOpen} onOpenChange={setAuthModalOpen} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-900 dark:to-emerald-900">
      <Header onAuthModalOpen={() => setAuthModalOpen(true)} />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Profile Settings
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Manage your account information and preferences
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Overview */}
          <div className="lg:col-span-1">
            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur border-emerald-100 dark:border-emerald-800">
              <CardHeader className="text-center">
                <div className="mx-auto w-24 h-24 bg-emerald-100 dark:bg-emerald-900 rounded-full flex items-center justify-center mb-4">
                  <User size={40} className="text-emerald-600 dark:text-emerald-400" />
                </div>
                <CardTitle>{user?.FirstName} {user?.LastName}</CardTitle>
                <CardDescription>{user?.Email}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Account Status</span>
                  <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                    <CheckCircle size={12} className="mr-1" />
                    Active
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Broker ID</span>
                      {/* <Badge variant="outline">{user?.brokerId}</Badge> */}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Member Since</span>
                  <span className="text-sm">{new Date().getFullYear()}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Profile Information */}
          <div className="lg:col-span-2">
            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur border-emerald-100 dark:border-emerald-800">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <User size={20} />
                    Personal Information
                  </CardTitle>
                  <CardDescription>
                    Update your personal details and contact information
                  </CardDescription>
                </div>
                <Button
                  variant={isEditing ? "default" : "outline"}
                  onClick={isEditing ? handleSave : () => setIsEditing(true)}
                  className={isEditing ? "bg-emerald-600 hover:bg-emerald-700" : ""}
                >
                  {isEditing ? (
                    <>
                      <Save size={16} className="mr-2" />
                      Save Changes
                    </>
                  ) : (
                    'Edit Profile'
                  )}
                </Button>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="firstName"
                        value={formData.firstName}
                        onChange={(e) => handleInputChange('firstName', e.target.value)}
                        disabled={!isEditing}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="lastName"
                        value={formData.lastName}
                        onChange={(e) => handleInputChange('lastName', e.target.value)}
                        disabled={!isEditing}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        disabled={!isEditing}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="brokerId">Broker ID</Label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="brokerId"
                        // value={formData.brokerId}
                        disabled
                        className="pl-10 bg-gray-50 dark:bg-gray-800"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="phone"
                        value={formData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        disabled={!isEditing}
                        className="pl-10"
                        placeholder="+20 XXX XXX XXXX"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="address"
                        value={formData.address}
                        onChange={(e) => handleInputChange('address', e.target.value)}
                        disabled={!isEditing}
                        className="pl-10"
                        placeholder="Your address"
                      />
                    </div>
                  </div>
                </div>

                {isEditing && (
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      Make sure to save your changes before leaving this page.
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>

            {/* Account Settings */}
            <Card className="mt-6 bg-white/80 dark:bg-gray-800/80 backdrop-blur border-emerald-100 dark:border-emerald-800">
              <CardHeader>
                <CardTitle>Account Settings</CardTitle>
                <CardDescription>
                  Manage your account preferences and security
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                  <div>
                    <div className="font-medium">Two-Factor Authentication</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Add an extra layer of security to your account
                    </div>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => toast({
                      title: "Two-Factor Authentication",
                      description: "This feature will be available in the next update",
                    })}
                  > 
                    Enable
                  </Button> 
                  <Button 
                  
                    variant="outline" 
                    size="sm"
                    onClick={() => toast({
                      title: "Email Notifications",
                      description: "Notification preferences will be available soon",
                    })}
                  >
                    Configure
                  </Button>
                  <Button variant="destructive" size="sm">
                  <Button 
                    variant="destructive" 
                    size="sm"
                    onClick={handleDeleteAccount}
                  >
                    Delete
                  </Button>
                  </Button>
                </div>

                <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                  <div>
                    <div className="font-medium">Email Notifications</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Receive updates about your trading activity
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    Configure
                  </Button>
                </div>

                <div className="flex items-center justify-between p-4 border border-red-200 dark:border-red-700 rounded-lg">
                  <div>
                    <div className="font-medium text-red-600 dark:text-red-400">Delete Account</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Permanently delete your account and all data
                    </div>
                  </div>
                  <Button variant="destructive" size="sm" onClick={handleDeleteAccount}>
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <AuthModal open={authModalOpen} onOpenChange={setAuthModalOpen} />
    </div>
  );
}