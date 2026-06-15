import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Store, Shield, FileText, Phone, Loader2, AlertCircle } from "lucide-react";
import { getSettings, updateSettingsGroup } from "@/services/settingsService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const storeSections = [
  { id: "store-profile", label: "Store Profile", icon: Store },
  { id: "privacy", label: "Privacy Policy", icon: Shield },
  { id: "terms", label: "Terms & Security", icon: FileText },
  { id: "contact", label: "Contact Page", icon: Phone },
];

const emptyStore = {
  storeName: "", email: "", phone: "", logoUrl: "", logoSize: 36,
  address: "", privacyPolicy: "", termsContent: "", contactPage: "",
  supportEmail: "", whatsapp: "", location: "", mapLocation: "",
};

export default function StoreSettings() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeSection, setActiveSection] = useState(
    () => searchParams.get("section") || "store-profile"
  );
  const queryClient = useQueryClient();
  const [store, setStore] = useState(emptyStore);

  const { data: settings, isLoading, error } = useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      const res = await getSettings();
      return res.data?.settings || {};
    },
  });

  // Map backend nested settings → flat store object once loaded
  useEffect(() => {
    if (!settings || Object.keys(settings).length === 0) return;
    const s = settings;
    setStore({
      storeName: s.store?.storeName?.value ?? "",
      email: s.store?.email?.value ?? "",
      phone: s.store?.phone?.value ?? "",
      logoUrl: s.store?.logoUrl?.value ?? "",
      logoSize: s.store?.logoSize?.value ?? 36,
      address: s.store?.address?.value ?? "",
      privacyPolicy: s.privacy?.privacyPolicy?.value ?? "",
      termsContent: s.terms?.termsContent?.value ?? "",
      contactPage: s.contact?.contactPage?.value ?? "",
      supportEmail: s.store?.supportEmail?.value ?? "",
      whatsapp: s.store?.whatsapp?.value ?? "",
      location: s.store?.location?.value ?? "",
      mapLocation: s.store?.mapLocation?.value ?? "",
    });
  }, [settings]);

  useEffect(() => {
    const section = searchParams.get("section");
    if (section && storeSections.some((s) => s.id === section)) {
      setActiveSection(section);
    }
  }, [searchParams]);

  const selectSection = (id) => {
    setActiveSection(id);
    setSearchParams({ section: id });
  };

  const saveMutation = useMutation({
    mutationFn: ({ group, data }) => updateSettingsGroup(group, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      toast.success("Settings saved successfully!");
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || err.message || "Failed to save settings");
    },
  });

  const handleSaveStore = () => {
    saveMutation.mutate({
      group: "store",
      data: {
        storeName: store.storeName,
        email: store.email,
        phone: store.phone,
        logoUrl: store.logoUrl,
        logoSize: store.logoSize,
        address: store.address,
        supportEmail: store.supportEmail,
        whatsapp: store.whatsapp,
        location: store.location,
        mapLocation: store.mapLocation,
      },
    });
  };

  const handleSaveContent = (group, data) => {
    saveMutation.mutate({ group, data });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-3 text-muted-foreground">
        <AlertCircle className="w-8 h-8 text-destructive" />
        <p className="text-sm">Failed to load settings. Please try again.</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">Store Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your store profile, policies, and contact information
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6">
        <nav className="space-y-1">
          {storeSections.map((s) => (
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
          {activeSection === "store-profile" && (
            <>
              <h2 className="font-heading font-semibold text-lg text-foreground">Store Profile</h2>
              <div className="space-y-4 max-w-lg">
                <div>
                  <Label>Store Name</Label>
                  <Input value={store.storeName} onChange={(e) => setStore({ ...store, storeName: e.target.value })} className="mt-1.5" />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input type="email" value={store.email} onChange={(e) => setStore({ ...store, email: e.target.value })} className="mt-1.5" />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input value={store.phone} onChange={(e) => setStore({ ...store, phone: e.target.value })} className="mt-1.5" />
                </div>
                <div>
                  <Label>Logo URL</Label>
                  <Input value={store.logoUrl} onChange={(e) => setStore({ ...store, logoUrl: e.target.value })} placeholder="https://..." className="mt-1.5" />
                  {store.logoUrl && (
                    <img src={store.logoUrl} alt="Logo preview" style={{ width: store.logoSize || 36, height: store.logoSize || 36 }} className="rounded-lg object-contain border border-border mt-2" />
                  )}
                </div>
                <div>
                  <Label>Address</Label>
                  <Textarea value={store.address} onChange={(e) => setStore({ ...store, address: e.target.value })} rows={3} className="mt-1.5" />
                </div>
                <Button onClick={handleSaveStore} disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? "Saving..." : "Save Store Profile"}
                </Button>
              </div>
            </>
          )}

          {activeSection === "privacy" && (
            <>
              <h2 className="font-heading font-semibold text-lg text-foreground">Privacy Policy</h2>
              <p className="text-sm text-muted-foreground">Content shown on your store privacy page</p>
              <Textarea
                value={store.privacyPolicy || ""}
                onChange={(e) => setStore({ ...store, privacyPolicy: e.target.value })}
                rows={10}
                className="mt-2"
              />
              <Button className="mt-4" onClick={() => handleSaveContent("privacy", { privacyPolicy: store.privacyPolicy })} disabled={saveMutation.isPending}>
                {saveMutation.isPending ? "Saving..." : "Save Privacy Policy"}
              </Button>
            </>
          )}

          {activeSection === "terms" && (
            <>
              <h2 className="font-heading font-semibold text-lg text-foreground">Terms & Security</h2>
              <p className="text-sm text-muted-foreground">Terms of service and security policy for your store</p>
              <Textarea
                value={store.termsContent || ""}
                onChange={(e) => setStore({ ...store, termsContent: e.target.value })}
                rows={10}
                className="mt-2"
              />
              <Button className="mt-4" onClick={() => handleSaveContent("terms", { termsContent: store.termsContent })} disabled={saveMutation.isPending}>
                {saveMutation.isPending ? "Saving..." : "Save Terms"}
              </Button>
            </>
          )}

          {activeSection === "contact" && (
            <>
              <h2 className="font-heading font-semibold text-lg text-foreground">Contact Page</h2>
              <div className="space-y-4 max-w-lg">
                <div>
                  <Label>Contact Page Content</Label>
                  <Textarea value={store.contactPage || ""} onChange={(e) => setStore({ ...store, contactPage: e.target.value })} rows={4} className="mt-1.5" />
                </div>
                <div>
                  <Label>Support Email</Label>
                  <Input type="email" value={store.supportEmail || ""} onChange={(e) => setStore({ ...store, supportEmail: e.target.value })} className="mt-1.5" />
                </div>
                <div>
                  <Label>WhatsApp Number</Label>
                  <Input value={store.whatsapp || ""} onChange={(e) => setStore({ ...store, whatsapp: e.target.value })} className="mt-1.5" />
                </div>
                <div>
                  <Label>Store Location</Label>
                  <Input
                    value={store.location || ""}
                    onChange={(e) => setStore({ ...store, location: e.target.value })}
                    placeholder="Example: Hyderabad, Telangana"
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label>Map Location URL</Label>
                  <Input
                    value={store.mapLocation || ""}
                    onChange={(e) => setStore({ ...store, mapLocation: e.target.value })}
                    placeholder="Paste Google Maps link"
                    className="mt-1.5"
                  />
                </div>
                <Button onClick={handleSaveStore} disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? "Saving..." : "Save Contact Settings"}
                </Button>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}
