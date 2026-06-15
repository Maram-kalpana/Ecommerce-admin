import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { useTheme } from "@/contexts/ThemeContext";
import {
  User, Bell, Lock, Palette, Check, LogOut,
} from "lucide-react";
import {
  useUICustomization,
  colorPresets,
  fontPresets,
  borderRadiusPresets,
  navColorPresets,
} from "@/contexts/UICustomizationContext";
import {
  getAdminProfile,
  saveAdminProfile,
  getStoreSettings,
  saveStoreSettings,
  getNotificationPrefs,
  saveNotificationPrefs,
  getSecuritySettings,
  saveSecuritySettings,
} from "@/utils/localStorage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { ToggleRow } from "@/pages/settings/ToggleRow";

const adminSections = [
  { id: "profile", label: "Profile", icon: User },
  { id: "appearance", label: "Appearance", icon: Palette },
  // { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: Lock },
];

export default function AdminSettings() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeSection, setActiveSection] = useState(() => searchParams.get("section") || "profile");
  const { isDark, toggle } = useTheme();
  const ui = useUICustomization();

  const [admin, setAdmin] = useState(getAdminProfile());
  const [store, setStore] = useState(getStoreSettings());
  // const [notifications, setNotifications] = useState(getNotificationPrefs());
  const [security, setSecurity] = useState(getSecuritySettings());

  useEffect(() => {
    const section = searchParams.get("section");
    if (section && adminSections.some((s) => s.id === section)) {
      setActiveSection(section);
    }
  }, [searchParams]);

  const selectSection = (id) => {
    setActiveSection(id);
    setSearchParams({ section: id });
  };

  const handleSaveAdmin = () => {
    saveAdminProfile(admin);
    toast.success("Admin profile saved!");
  };

  const handleSaveStore = () => {
    saveStoreSettings(store);
    toast.success("Store settings saved!");
  };

  const handleSaveNotifications = () => {
    saveNotificationPrefs(notifications);
    toast.success("Notification preferences saved!");
  };

  const handleSaveSecurity = () => {
    saveSecuritySettings(security);
    toast.success("Security settings saved!");
  };

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      navigate("/");
    }
  };

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">Admin Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your admin profile, appearance, and security preferences
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6">
        <nav className="space-y-1">
          {adminSections.map((s) => (
            <button
              key={s.id}
              onClick={() => selectSection(s.id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition ${
                activeSection === s.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-secondary"
              }`}
            >
              <s.icon className="w-4 h-4" />
              {s.label}
            </button>
          ))}
        </nav>

        <motion.div
          key={activeSection}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-card rounded-xl border border-border p-6 space-y-6"
        >
          {activeSection === "profile" && (
            <>
              <h2 className="font-heading font-semibold text-lg text-foreground">Admin Profile</h2>
              <div className="space-y-4 max-w-lg">
                {[
                  { key: "name", label: "Full Name" },
                  { key: "email", label: "Email", type: "email" },
                  { key: "role", label: "Role" },
                  { key: "phone", label: "Phone" },
                ].map((field) => (
                  <div key={field.key}>
                    <Label>{field.label}</Label>
                    <Input
                      type={field.type || "text"}
                      value={admin[field.key] || ""}
                      onChange={(e) => setAdmin({ ...admin, [field.key]: e.target.value })}
                      className="mt-1.5"
                    />
                  </div>
                ))}
                <Button onClick={handleSaveAdmin}>Save Profile</Button>
              </div>
            </>
          )}

          {activeSection === "appearance" && (
            <>
              <h2 className="font-heading font-semibold text-lg text-foreground">Appearance</h2>
              <div className="space-y-8">
                <div>
                  <h3 className="text-sm font-semibold text-foreground mb-3">Theme Mode</h3>
                  <div className="flex gap-3">
                    {[
                      { label: "Light", active: !isDark },
                      { label: "Dark", active: isDark },
                    ].map((mode) => (
                      <button
                        key={mode.label}
                        onClick={() => { if (!mode.active) toggle(); }}
                        className={`flex-1 max-w-[160px] h-20 rounded-xl border-2 transition-all flex flex-col items-center justify-center gap-1.5 ${
                          mode.active
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border bg-secondary text-muted-foreground hover:border-primary/40"
                        }`}
                      >
                        <div className={`w-8 h-5 rounded-md ${mode.label === "Light" ? "bg-white border border-border shadow-sm" : "bg-foreground"}`} />
                        <span className="text-xs font-medium">{mode.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-foreground mb-1">Color Palette</h3>
                  <p className="text-xs text-muted-foreground mb-3">Choose a primary accent color</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {colorPresets.map((preset) => {
                      const isActive = ui.colorPreset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          onClick={() => ui.setColorPreset(preset.id)}
                          className={`relative rounded-xl border-2 p-3 transition-all ${
                            isActive ? "border-primary shadow-md shadow-primary/20" : "border-border hover:border-primary/40"
                          }`}
                        >
                          {isActive && (
                            <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                              <Check className="w-3 h-3 text-primary-foreground" />
                            </div>
                          )}
                          <div className="flex gap-1 mb-2">
                            {preset.preview.map((color, i) => (
                              <div key={i} className="flex-1 h-6 rounded-md" style={{ backgroundColor: color }} />
                            ))}
                          </div>
                          <span className="text-xs font-medium text-foreground">{preset.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-foreground mb-1">Typography</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {fontPresets.map((preset) => {
                      const isActive = ui.fontPreset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          onClick={() => ui.setFontPreset(preset.id)}
                          className={`relative rounded-xl border-2 p-4 text-left transition-all ${
                            isActive ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"
                          }`}
                        >
                          <span className="block text-base font-bold text-foreground" style={{ fontFamily: `${preset.heading}, sans-serif` }}>
                            {preset.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-foreground mb-3">Border Radius</h3>
                  <div className="flex gap-3 flex-wrap">
                    {borderRadiusPresets.map((preset) => (
                      <button
                        key={preset.id}
                        onClick={() => ui.setBorderRadius(preset.id)}
                        className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all min-w-[80px] ${
                          ui.borderRadius === preset.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"
                        }`}
                      >
                        <div className="w-10 h-10 bg-primary/20 border-2 border-primary/50" style={{ borderRadius: preset.value }} />
                        <span className="text-xs font-medium">{preset.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-foreground mb-3">Navigation Background</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {navColorPresets.map((preset) => {
                      const isActive = ui.navColorPreset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          onClick={() => ui.setNavColorPreset(preset.id)}
                          className={`relative rounded-xl border-2 p-3 transition-all ${
                            isActive ? "border-primary shadow-md shadow-primary/20" : "border-border hover:border-primary/40"
                          }`}
                        >
                          <div className="w-full h-10 rounded-lg mb-2 border border-border/30" style={{ backgroundColor: preset.preview }} />
                          <span className="text-xs font-medium">{preset.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-foreground mb-3">Logo Size</h3>
                  <p className="text-xs text-muted-foreground mb-4">Adjust sidebar logo size ({store.logoSize || 36}px)</p>
                  <Slider
                    value={[store.logoSize || 36]}
                    onValueChange={([v]) => setStore({ ...store, logoSize: v })}
                    min={24}
                    max={64}
                    step={2}
                    className="max-w-md"
                  />
                  <Button className="mt-4" onClick={handleSaveStore}>Save Logo Size</Button>
                </div>
              </div>
            </>
          )}

          {/* {activeSection === "notifications" && (
            <>
              <h2 className="font-heading font-semibold text-lg text-foreground">Notifications</h2>
              <div className="max-w-lg">
                <ToggleRow label="Email notifications" checked={notifications.emailNotifications} onChange={(v) => setNotifications({ ...notifications, emailNotifications: v })} />
                <ToggleRow label="Push notifications" checked={notifications.pushNotifications} onChange={(v) => setNotifications({ ...notifications, pushNotifications: v })} />
                <ToggleRow label="Order updates" checked={notifications.orderUpdates} onChange={(v) => setNotifications({ ...notifications, orderUpdates: v })} />
                <ToggleRow label="Low stock alerts" checked={notifications.lowStockAlerts} onChange={(v) => setNotifications({ ...notifications, lowStockAlerts: v })} />
                <ToggleRow label="Review alerts" checked={notifications.reviewAlerts} onChange={(v) => setNotifications({ ...notifications, reviewAlerts: v })} />
                <ToggleRow label="Weekly digest" checked={notifications.weeklyDigest} onChange={(v) => setNotifications({ ...notifications, weeklyDigest: v })} />
                <Button className="mt-4" onClick={handleSaveNotifications}>Save Preferences</Button>
              </div>
            </>
          )} */}

          {activeSection === "security" && (
            <>
              <h2 className="font-heading font-semibold text-lg text-foreground">Security</h2>
              <div className="max-w-lg space-y-4">
                {/* <ToggleRow label="Two-factor authentication" description="Add an extra layer of security" checked={security.twoFactorEnabled} onChange={(v) => setSecurity({ ...security, twoFactorEnabled: v })} /> */}
                {/* <ToggleRow label="Login alerts" description="Get notified of new sign-ins" checked={security.loginAlerts} onChange={(v) => setSecurity({ ...security, loginAlerts: v })} /> */}
                {/* <div>
                  <Label>Session timeout (minutes)</Label>
                  <Input
                    type="number"
                    value={security.sessionTimeout}
                    onChange={(e) => setSecurity({ ...security, sessionTimeout: Number(e.target.value) })}
                    className="mt-1.5 max-w-[200px]"
                  />
                </div> */}
                {/* <div>
                  <Label>New Password</Label>
                  <Input type="password" placeholder="Enter new password" className="mt-1.5" />
                </div>
                <div>
                  <Label>Confirm Password</Label>
                  <Input type="password" placeholder="Confirm new password" className="mt-1.5" />
                </div> */}
                 <div>
                  <Label>Old Password</Label>
                  <Input
                    type="password"
                    value={security.oldPassword || ""}
                    onChange={(e) =>
                      setSecurity({ ...security, oldPassword: e.target.value })
                    }
                    placeholder="Enter old password"
                    className="mt-1.5"
                  />
                </div>

                <div>
                  <Label>New Password</Label>
                  <Input
                    type="password"
                    value={security.newPassword || ""}
                    onChange={(e) =>
                      setSecurity({ ...security, newPassword: e.target.value })
                    }
                    placeholder="Enter new password"
                    className="mt-1.5"
                  />
                </div>

                <div>
                  <Label>Confirm Password</Label>
                  <Input
                    type="password"
                    value={security.confirmPassword || ""}
                    onChange={(e) =>
                      setSecurity({ ...security, confirmPassword: e.target.value })
                    }
                    placeholder="Confirm new password"
                    className="mt-1.5"
                  />
                </div>
                <Button onClick={handleSaveSecurity}>Save Security Settings</Button>

                <div className="pt-6 mt-6 border-t border-border">
                  <h3 className="text-sm font-semibold text-foreground mb-1">Logout</h3>
                  <p className="text-xs text-muted-foreground mb-4">Sign out from your admin account on this device</p>
                  <Button
                    variant="outline"
                    className="text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive gap-2"
                    onClick={handleLogout}
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </Button>
                </div>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}
