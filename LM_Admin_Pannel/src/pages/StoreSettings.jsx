import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Save } from "lucide-react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import AboutUsPageBuilder, { resolveImageUrl } from "@/components/AboutUsPageBuilder";
import {
  getStoreInformation,
  updateStoreInformation,
  getAboutUsSettings,
  updateAboutUsSettings,
  getPrivacyPolicySettings,
  updatePrivacyPolicySettings,
  getTermsConditionsSettings,
  updateTermsConditionsSettings,
  getContactPageSettings,
  updateContactPageSettings,
  uploadSettingsImage,
} from "@/services/settingsService";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const TAB_FROM_PARAM = {
  "store-information": "store-information",
  "store-profile": "store-information",
  about: "about-us",
  "about-us": "about-us",
  privacy: "privacy-policy",
  "privacy-policy": "privacy-policy",
  terms: "terms-conditions",
  "terms-conditions": "terms-conditions",
  contact: "contact-page",
  "contact-page": "contact-page",
};

function resolveTabFromParams(searchParams) {
  const param = searchParams.get("tab") || searchParams.get("section");
  return TAB_FROM_PARAM[param] || "store-information";
}

const TABS = [
  { id: "store-information", label: "Store Information" },
  { id: "about-us", label: "About Us" },
  { id: "privacy-policy", label: "Privacy Policy" },
  { id: "terms-conditions", label: "Terms & Conditions" },
  { id: "contact-page", label: "Contact Page" },
];

const GST_TYPES = ["Regular", "Composition", "Unregistered", "SEZ", "Export"];

const quillModules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "strike"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["blockquote", "link"],
    ["clean"],
  ],
};

const quillFormats = [
  "header",
  "bold",
  "italic",
  "underline",
  "strike",
  "list",
  "bullet",
  "blockquote",
  "link",
];

const EMPTY_STORE = {
  companyName: "",
  contactEmail: "",
  websiteUrl: "",
  gstin: "",
  pan: "",
  cin: "",
  gstStateCode: "",
  gstRegistrationType: "Regular",
  facebookUrl: "",
  instagramUrl: "",
  linkedinUrl: "",
  youtubeUrl: "",
  whatsappNumber: "",
  whatsappMessage: "",
  storeAddress: "",
  city: "",
  state: "",
  country: "",
  postalCode: "",
  storeLogo: "",
  storeBanner: "",
};

const EMPTY_PRIVACY = { title: "", content: "" };
const EMPTY_TERMS = { title: "", content: "" };
const EMPTY_CONTACT = {
  pageTitle: "",
  contactHeading: "",
  contactDescription: "",
  phoneNumber: "",
  emailAddress: "",
  address: "",
  googleMapsEmbedUrl: "",
  supportHours: "",
};

function Field({ label, children, className = "" }) {
  return (
    <div className={className}>
      <Label className="text-sm font-medium">{label}</Label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

function ImageUploadField({ label, value, onUpload, uploading }) {
  return (
    <Field label={label}>
      <div className="flex flex-wrap items-center gap-3">
        <Input
          type="file"
          accept="image/*"
          disabled={uploading}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onUpload(file);
            e.target.value = "";
          }}
        />
        {value && (
          <img
            src={resolveImageUrl(value)}
            alt={label}
            className="h-16 w-24 object-cover rounded border border-border"
          />
        )}
      </div>
    </Field>
  );
}

export default function StoreSettings() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = resolveTabFromParams(searchParams);
  const [activeTab, setActiveTab] = useState(initialTab);
  const [visitedTabs, setVisitedTabs] = useState(() => new Set([activeTab]));
  const [dirtyTabs, setDirtyTabs] = useState({});
  const queryClient = useQueryClient();

  const [storeInfo, setStoreInfo] = useState(EMPTY_STORE);
  const [privacy, setPrivacy] = useState(EMPTY_PRIVACY);
  const [terms, setTerms] = useState(EMPTY_TERMS);
  const [contact, setContact] = useState(EMPTY_CONTACT);
  const [aboutSections, setAboutSections] = useState([]);
  const [logoUploading, setLogoUploading] = useState(false);
  const [bannerUploading, setBannerUploading] = useState(false);

  const markDirty = useCallback((tab) => {
    setDirtyTabs((prev) => ({ ...prev, [tab]: true }));
  }, []);

  const markClean = useCallback((tab) => {
    setDirtyTabs((prev) => ({ ...prev, [tab]: false }));
  }, []);

  const handleTabChange = (tab) => {
    if (dirtyTabs[activeTab]) {
      const proceed = window.confirm(
        "You have unsaved changes on this tab. Switch anyway? Your changes will be lost."
      );
      if (!proceed) return;
      markClean(activeTab);
    }
    setActiveTab(tab);
    setVisitedTabs((prev) => new Set([...prev, tab]));
    setSearchParams({ tab });
  };

  useEffect(() => {
    const hasDirty = Object.values(dirtyTabs).some(Boolean);
    const onBeforeUnload = (e) => {
      if (hasDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirtyTabs]);

  const storeQuery = useQuery({
    queryKey: ["settings", "store-information"],
    queryFn: getStoreInformation,
    enabled: visitedTabs.has("store-information"),
  });

  const aboutQuery = useQuery({
    queryKey: ["settings", "about-us"],
    queryFn: getAboutUsSettings,
    enabled: visitedTabs.has("about-us"),
  });

  const privacyQuery = useQuery({
    queryKey: ["settings", "privacy-policy"],
    queryFn: getPrivacyPolicySettings,
    enabled: visitedTabs.has("privacy-policy"),
  });

  const termsQuery = useQuery({
    queryKey: ["settings", "terms-conditions"],
    queryFn: getTermsConditionsSettings,
    enabled: visitedTabs.has("terms-conditions"),
  });

  const contactQuery = useQuery({
    queryKey: ["settings", "contact-page"],
    queryFn: getContactPageSettings,
    enabled: visitedTabs.has("contact-page"),
  });

  const storeInitialized = useRef(false);
  useEffect(() => {
    if (storeQuery.data && !storeInitialized.current) {
      setStoreInfo({ ...EMPTY_STORE, ...storeQuery.data?.data });
      storeInitialized.current = true;
    }
  }, [storeQuery.data]);

  const aboutInitialized = useRef(false);
  useEffect(() => {
    if (aboutQuery.data && !aboutInitialized.current) {
      setAboutSections(aboutQuery.data?.data?.sections || []);
      aboutInitialized.current = true;
    }
  }, [aboutQuery.data]);

  const privacyInitialized = useRef(false);
  useEffect(() => {
    if (privacyQuery.data && !privacyInitialized.current) {
      setPrivacy({ ...EMPTY_PRIVACY, ...privacyQuery.data?.data });
      privacyInitialized.current = true;
    }
  }, [privacyQuery.data]);

  const termsInitialized = useRef(false);
  useEffect(() => {
    if (termsQuery.data && !termsInitialized.current) {
      setTerms({ ...EMPTY_TERMS, ...termsQuery.data?.data });
      termsInitialized.current = true;
    }
  }, [termsQuery.data]);

  const contactInitialized = useRef(false);
  useEffect(() => {
    if (contactQuery.data && !contactInitialized.current) {
      setContact({ ...EMPTY_CONTACT, ...contactQuery.data?.data });
      contactInitialized.current = true;
    }
  }, [contactQuery.data]);

  const storeMutation = useMutation({
    mutationFn: updateStoreInformation,
    onSuccess: (res) => {
      setStoreInfo({ ...EMPTY_STORE, ...res.data });
      storeInitialized.current = true;
      markClean("store-information");
      queryClient.invalidateQueries({ queryKey: ["settings", "store-information"] });
      toast.success("Store information saved successfully!");
    },
    onError: (err) => toast.error(err.response?.data?.message || "Failed to save store information"),
  });

  const aboutMutation = useMutation({
    mutationFn: updateAboutUsSettings,
    onSuccess: (res) => {
      setAboutSections(res.data?.sections || []);
      aboutInitialized.current = true;
      markClean("about-us");
      queryClient.invalidateQueries({ queryKey: ["settings", "about-us"] });
      toast.success("About Us page saved successfully!");
    },
    onError: (err) => toast.error(err.response?.data?.message || "Failed to save About Us page"),
  });

  const privacyMutation = useMutation({
    mutationFn: updatePrivacyPolicySettings,
    onSuccess: (res) => {
      setPrivacy({ ...EMPTY_PRIVACY, ...res.data });
      markClean("privacy-policy");
      queryClient.invalidateQueries({ queryKey: ["settings", "privacy-policy"] });
      toast.success("Privacy policy saved successfully!");
    },
    onError: (err) => toast.error(err.response?.data?.message || "Failed to save privacy policy"),
  });

  const termsMutation = useMutation({
    mutationFn: updateTermsConditionsSettings,
    onSuccess: (res) => {
      setTerms({ ...EMPTY_TERMS, ...res.data });
      markClean("terms-conditions");
      queryClient.invalidateQueries({ queryKey: ["settings", "terms-conditions"] });
      toast.success("Terms & conditions saved successfully!");
    },
    onError: (err) => toast.error(err.response?.data?.message || "Failed to save terms & conditions"),
  });

  const contactMutation = useMutation({
    mutationFn: updateContactPageSettings,
    onSuccess: (res) => {
      setContact({ ...EMPTY_CONTACT, ...res.data });
      markClean("contact-page");
      queryClient.invalidateQueries({ queryKey: ["settings", "contact-page"] });
      toast.success("Contact page saved successfully!");
    },
    onError: (err) => toast.error(err.response?.data?.message || "Failed to save contact page"),
  });

  const updateStoreField = (field, value) => {
    setStoreInfo((prev) => ({ ...prev, [field]: value }));
    markDirty("store-information");
  };

  const handleLogoUpload = async (file) => {
    setLogoUploading(true);
    try {
      const url = await uploadSettingsImage(file);
      updateStoreField("storeLogo", url);
      toast.success("Logo uploaded.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Logo upload failed");
    } finally {
      setLogoUploading(false);
    }
  };

  const handleBannerUpload = async (file) => {
    setBannerUploading(true);
    try {
      const url = await uploadSettingsImage(file);
      updateStoreField("storeBanner", url);
      toast.success("Banner uploaded.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Banner upload failed");
    } finally {
      setBannerUploading(false);
    }
  };

  const aboutDirtyEnabled = useRef(false);
  useEffect(() => {
    if (aboutQuery.data) aboutDirtyEnabled.current = true;
  }, [aboutQuery.data]);

  const handleAboutChange = useCallback(() => {
    if (aboutDirtyEnabled.current) markDirty("about-us");
  }, [markDirty]);

  const tabLoading = {
    "store-information": storeQuery.isLoading,
    "about-us": aboutQuery.isLoading,
    "privacy-policy": privacyQuery.isLoading,
    "terms-conditions": termsQuery.isLoading,
    "contact-page": contactQuery.isLoading,
  };

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">Store Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your store profile, policies, and content pages.
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="w-full flex flex-wrap justify-start border-b rounded-none bg-transparent p-0 h-auto gap-0">
          {TABS.map((tab) => (
            <TabsTrigger
              key={tab.id}
              value={tab.id}
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary px-4 py-3 text-sm font-medium data-[state=active]:text-primary text-muted-foreground whitespace-nowrap"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* Store Information */}
        <TabsContent value="store-information" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Store Information</CardTitle>
              <CardDescription>Basic company details, tax info, social links, and branding.</CardDescription>
            </CardHeader>
            <CardContent>
              {tabLoading["store-information"] ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="Company Name">
                      <Input
                        value={storeInfo.companyName}
                        onChange={(e) => updateStoreField("companyName", e.target.value)}
                        placeholder="Your company name"
                      />
                    </Field>
                    <Field label="Contact Email">
                      <Input
                        type="email"
                        value={storeInfo.contactEmail}
                        onChange={(e) => updateStoreField("contactEmail", e.target.value)}
                        placeholder="contact@store.com"
                      />
                    </Field>
                    <Field label="Website URL">
                      <Input
                        value={storeInfo.websiteUrl}
                        onChange={(e) => updateStoreField("websiteUrl", e.target.value)}
                        placeholder="https://yourstore.com"
                      />
                    </Field>
                    <Field label="GSTIN">
                      <Input
                        value={storeInfo.gstin}
                        onChange={(e) => updateStoreField("gstin", e.target.value)}
                        placeholder="22AAAAA0000A1Z5"
                      />
                    </Field>
                    <Field label="PAN">
                      <Input
                        value={storeInfo.pan}
                        onChange={(e) => updateStoreField("pan", e.target.value)}
                        placeholder="AAAAA0000A"
                      />
                    </Field>
                    <Field label="CIN">
                      <Input
                        value={storeInfo.cin}
                        onChange={(e) => updateStoreField("cin", e.target.value)}
                        placeholder="U12345AB2020PTC000000"
                      />
                    </Field>
                    <Field label="GST State Code">
                      <Input
                        value={storeInfo.gstStateCode}
                        onChange={(e) => updateStoreField("gstStateCode", e.target.value)}
                        placeholder="36"
                      />
                    </Field>
                    <Field label="GST Registration Type">
                      <Select
                        value={storeInfo.gstRegistrationType}
                        onValueChange={(val) => updateStoreField("gstRegistrationType", val)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {GST_TYPES.map((type) => (
                            <SelectItem key={type} value={type}>{type}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                    <Field label="Facebook URL">
                      <Input
                        value={storeInfo.facebookUrl}
                        onChange={(e) => updateStoreField("facebookUrl", e.target.value)}
                        placeholder="https://facebook.com/yourpage"
                      />
                    </Field>
                    <Field label="Instagram URL">
                      <Input
                        value={storeInfo.instagramUrl}
                        onChange={(e) => updateStoreField("instagramUrl", e.target.value)}
                        placeholder="https://instagram.com/yourpage"
                      />
                    </Field>
                    <Field label="LinkedIn URL">
                      <Input
                        value={storeInfo.linkedinUrl}
                        onChange={(e) => updateStoreField("linkedinUrl", e.target.value)}
                        placeholder="https://linkedin.com/company/yourpage"
                      />
                    </Field>
                    <Field label="YouTube URL">
                      <Input
                        value={storeInfo.youtubeUrl}
                        onChange={(e) => updateStoreField("youtubeUrl", e.target.value)}
                        placeholder="https://youtube.com/@yourchannel"
                      />
                    </Field>
                    <Field label="WhatsApp Number">
                      <Input
                        value={storeInfo.whatsappNumber}
                        onChange={(e) => updateStoreField("whatsappNumber", e.target.value)}
                        placeholder="+91 9876543210"
                      />
                    </Field>
                    <Field label="WhatsApp Message">
                      <Input
                        value={storeInfo.whatsappMessage}
                        onChange={(e) => updateStoreField("whatsappMessage", e.target.value)}
                        placeholder="Hi, I have a question about..."
                      />
                    </Field>
                    <Field label="Store Address" className="md:col-span-2">
                      <Textarea
                        value={storeInfo.storeAddress}
                        onChange={(e) => updateStoreField("storeAddress", e.target.value)}
                        rows={2}
                        placeholder="Street address"
                      />
                    </Field>
                    <Field label="City">
                      <Input
                        value={storeInfo.city}
                        onChange={(e) => updateStoreField("city", e.target.value)}
                      />
                    </Field>
                    <Field label="State">
                      <Input
                        value={storeInfo.state}
                        onChange={(e) => updateStoreField("state", e.target.value)}
                      />
                    </Field>
                    <Field label="Country">
                      <Input
                        value={storeInfo.country}
                        onChange={(e) => updateStoreField("country", e.target.value)}
                      />
                    </Field>
                    <Field label="Postal Code">
                      <Input
                        value={storeInfo.postalCode}
                        onChange={(e) => updateStoreField("postalCode", e.target.value)}
                      />
                    </Field>
                    <ImageUploadField
                      label="Store Logo Upload"
                      value={storeInfo.storeLogo}
                      uploading={logoUploading}
                      onUpload={handleLogoUpload}
                    />
                    <ImageUploadField
                      label="Store Banner Upload"
                      value={storeInfo.storeBanner}
                      uploading={bannerUploading}
                      onUpload={handleBannerUpload}
                    />
                  </div>
                  <Button
                    onClick={() => storeMutation.mutate(storeInfo)}
                    disabled={storeMutation.isPending}
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {storeMutation.isPending ? "Saving..." : "Save Store Information"}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* About Us */}
        <TabsContent value="about-us" className="mt-6">
          <Card>
            <CardContent className="pt-6">
              {tabLoading["about-us"] ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <AboutUsPageBuilder
                  initialSections={aboutSections}
                  isSaving={aboutMutation.isPending}
                  onChange={handleAboutChange}
                  onSave={(sections) => aboutMutation.mutate({ sections })}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Privacy Policy */}
        <TabsContent value="privacy-policy" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Privacy Policy</CardTitle>
              <CardDescription>Content shown on your store privacy page.</CardDescription>
            </CardHeader>
            <CardContent>
              {tabLoading["privacy-policy"] ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <div className="space-y-4 max-w-3xl">
                  <Field label="Title">
                    <Input
                      value={privacy.title}
                      onChange={(e) => {
                        setPrivacy((p) => ({ ...p, title: e.target.value }));
                        markDirty("privacy-policy");
                      }}
                      placeholder="Privacy Policy"
                    />
                  </Field>
                  <Field label="Content">
                    <div className="rich-editor-wrapper">
                      <ReactQuill
                        theme="snow"
                        value={privacy.content}
                        onChange={(value) => {
                          setPrivacy((p) => ({ ...p, content: value }));
                          markDirty("privacy-policy");
                        }}
                        modules={quillModules}
                        formats={quillFormats}
                        placeholder="Write your privacy policy..."
                      />
                    </div>
                  </Field>
                  <Button
                    onClick={() => privacyMutation.mutate(privacy)}
                    disabled={privacyMutation.isPending}
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {privacyMutation.isPending ? "Saving..." : "Save Privacy Policy"}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Terms & Conditions */}
        <TabsContent value="terms-conditions" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Terms & Conditions</CardTitle>
              <CardDescription>Terms of service for your store.</CardDescription>
            </CardHeader>
            <CardContent>
              {tabLoading["terms-conditions"] ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <div className="space-y-4 max-w-3xl">
                  <Field label="Title">
                    <Input
                      value={terms.title}
                      onChange={(e) => {
                        setTerms((t) => ({ ...t, title: e.target.value }));
                        markDirty("terms-conditions");
                      }}
                      placeholder="Terms & Conditions"
                    />
                  </Field>
                  <Field label="Content">
                    <div className="rich-editor-wrapper">
                      <ReactQuill
                        theme="snow"
                        value={terms.content}
                        onChange={(value) => {
                          setTerms((t) => ({ ...t, content: value }));
                          markDirty("terms-conditions");
                        }}
                        modules={quillModules}
                        formats={quillFormats}
                        placeholder="Write your terms and conditions..."
                      />
                    </div>
                  </Field>
                  <Button
                    onClick={() => termsMutation.mutate(terms)}
                    disabled={termsMutation.isPending}
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {termsMutation.isPending ? "Saving..." : "Save Terms & Conditions"}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Contact Page */}
        <TabsContent value="contact-page" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Contact Page</CardTitle>
              <CardDescription>Configure your store contact page content.</CardDescription>
            </CardHeader>
            <CardContent>
              {tabLoading["contact-page"] ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <div className="space-y-4 max-w-2xl">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="Page Title">
                      <Input
                        value={contact.pageTitle}
                        onChange={(e) => {
                          setContact((c) => ({ ...c, pageTitle: e.target.value }));
                          markDirty("contact-page");
                        }}
                        placeholder="Contact Us"
                      />
                    </Field>
                    <Field label="Contact Heading">
                      <Input
                        value={contact.contactHeading}
                        onChange={(e) => {
                          setContact((c) => ({ ...c, contactHeading: e.target.value }));
                          markDirty("contact-page");
                        }}
                        placeholder="Get in Touch"
                      />
                    </Field>
                  </div>
                  <Field label="Contact Description">
                    <Textarea
                      value={contact.contactDescription}
                      onChange={(e) => {
                        setContact((c) => ({ ...c, contactDescription: e.target.value }));
                        markDirty("contact-page");
                      }}
                      rows={4}
                      placeholder="We'd love to hear from you..."
                    />
                  </Field>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="Phone Number">
                      <Input
                        value={contact.phoneNumber}
                        onChange={(e) => {
                          setContact((c) => ({ ...c, phoneNumber: e.target.value }));
                          markDirty("contact-page");
                        }}
                        placeholder="+91 9876543210"
                      />
                    </Field>
                    <Field label="Email Address">
                      <Input
                        type="email"
                        value={contact.emailAddress}
                        onChange={(e) => {
                          setContact((c) => ({ ...c, emailAddress: e.target.value }));
                          markDirty("contact-page");
                        }}
                        placeholder="support@store.com"
                      />
                    </Field>
                  </div>
                  <Field label="Address">
                    <Textarea
                      value={contact.address}
                      onChange={(e) => {
                        setContact((c) => ({ ...c, address: e.target.value }));
                        markDirty("contact-page");
                      }}
                      rows={2}
                      placeholder="Store address"
                    />
                  </Field>
                  <Field label="Google Maps Embed URL">
                    <Input
                      value={contact.googleMapsEmbedUrl}
                      onChange={(e) => {
                        setContact((c) => ({ ...c, googleMapsEmbedUrl: e.target.value }));
                        markDirty("contact-page");
                      }}
                      placeholder="https://www.google.com/maps/embed?..."
                    />
                  </Field>
                  <Field label="Support Hours">
                    <Input
                      value={contact.supportHours}
                      onChange={(e) => {
                        setContact((c) => ({ ...c, supportHours: e.target.value }));
                        markDirty("contact-page");
                      }}
                      placeholder="Mon–Sat, 9 AM – 6 PM"
                    />
                  </Field>
                  <Button
                    onClick={() => contactMutation.mutate(contact)}
                    disabled={contactMutation.isPending}
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {contactMutation.isPending ? "Saving..." : "Save Contact Page"}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
