import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, Save, Upload, Eye, MapPin, Mail, Phone, X } from "lucide-react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { getContentPage, updateContentPage } from "@/services/settingsService";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

import { resolveUploadUrl } from "@/utils/imageUrl";

const quillModules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "strike"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["blockquote", "code-block"],
    [{ color: [] }, { background: [] }],
    ["link", "image"],
    ["clean"],
  ],
};

const quillFormats = [
  "header",
  "bold", "italic", "underline", "strike",
  "list", "bullet",
  "blockquote", "code-block",
  "color", "background",
  "link", "image",
];

export default function Conditions() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("about");

  // Tab Content States
  const [aboutForm, setAboutForm] = useState({ title: "", content: "" });
  const [aboutImageFile, setAboutImageFile] = useState(null);
  const [aboutImagePreview, setAboutImagePreview] = useState(null);

  const [contactForm, setContactForm] = useState({
    storeName: "",
    email: "",
    mobile: "",
    alternateMobile: "",
    address: "",
    googleMapsUrl: "",
    whatsappNumber: ""
  });

  const [privacyForm, setPrivacyForm] = useState({ title: "", content: "" });
  const [termsForm, setTermsForm] = useState({ title: "", content: "" });
  const [shippingForm, setShippingForm] = useState({ title: "", content: "" });
  const [refundForm, setRefundForm] = useState({ title: "", content: "" });

  // Queries
  const { data: pageData, isLoading: isPageLoading } = useQuery({
    queryKey: ["contentPage", activeTab],
    queryFn: () => getContentPage(activeTab).then(r => r.data),
    staleTime: 0
  });

  // Populate States based on Query Data
  useEffect(() => {
    if (!pageData) return;
    
    if (activeTab === "about") {
      setAboutForm({
        title: pageData.title || "",
        content: pageData.content || ""
      });
      setAboutImagePreview(pageData.image ? resolveUploadUrl(pageData.image, "content") : null);
      setAboutImageFile(null);
    } else if (activeTab === "contact") {
      const contactData = pageData.content || {};
      setContactForm({
        storeName: contactData.storeName || "",
        email: contactData.email || "",
        mobile: contactData.mobile || "",
        alternateMobile: contactData.alternateMobile || "",
        address: contactData.address || "",
        googleMapsUrl: contactData.googleMapsUrl || "",
        whatsappNumber: contactData.whatsappNumber || ""
      });
    } else if (activeTab === "privacy-policy") {
      setPrivacyForm({
        title: pageData.title || "",
        content: pageData.content || ""
      });
    } else if (activeTab === "terms-conditions") {
      setTermsForm({
        title: pageData.title || "",
        content: pageData.content || ""
      });
    } else if (activeTab === "shipping-policy") {
      setShippingForm({
        title: pageData.title || "",
        content: pageData.content || ""
      });
    } else if (activeTab === "refund-policy") {
      setRefundForm({
        title: pageData.title || "",
        content: pageData.content || ""
      });
    }
  }, [pageData, activeTab]);

  // Mutations
  const updateMutation = useMutation({
    mutationFn: ({ key, payload }) => updateContentPage(key, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contentPage", activeTab] });
      toast.success("Page updated successfully!");
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || err.message || "Failed to update page");
    }
  });

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setAboutImageFile(file);
      setAboutImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSaveAbout = (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("title", aboutForm.title);
    formData.append("content", aboutForm.content);
    if (aboutImageFile) {
      formData.append("image", aboutImageFile);
    } else if (aboutImagePreview === null) {
      formData.append("image", "");
    }
    updateMutation.mutate({ key: "about", payload: formData });
  };

  const handleSaveContact = (e) => {
    e.preventDefault();
    updateMutation.mutate({
      key: "contact",
      payload: {
        title: "Contact Us",
        content: contactForm
      }
    });
  };

  const handleSavePolicy = (key, state) => {
    updateMutation.mutate({
      key,
      payload: {
        title: state.title,
        content: state.content
      }
    });
  };

  return (
    <div className="p-4 md:p-6 max-w-[1400px] mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">Conditions & Policies</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage legal, content, contact pages and policies shown on the main store.
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="w-full flex flex-wrap justify-start gap-1 border-b rounded-none bg-transparent p-0 h-auto">
          <TabsTrigger value="about" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary px-4 py-3 text-sm font-medium data-[state=active]:text-primary text-muted-foreground">About Us</TabsTrigger>
          <TabsTrigger value="contact" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary px-4 py-3 text-sm font-medium data-[state=active]:text-primary text-muted-foreground">Contact Us</TabsTrigger>
          <TabsTrigger value="privacy-policy" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary px-4 py-3 text-sm font-medium data-[state=active]:text-primary text-muted-foreground">Privacy Policy</TabsTrigger>
          <TabsTrigger value="terms-conditions" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary px-4 py-3 text-sm font-medium data-[state=active]:text-primary text-muted-foreground">Terms & Conditions</TabsTrigger>
          <TabsTrigger value="shipping-policy" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary px-4 py-3 text-sm font-medium data-[state=active]:text-primary text-muted-foreground">Shipping Policy</TabsTrigger>
          <TabsTrigger value="refund-policy" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary px-4 py-3 text-sm font-medium data-[state=active]:text-primary text-muted-foreground">Refund Policy</TabsTrigger>
        </TabsList>

        {isPageLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {/* ════ ABOUT US TAB ════ */}
            <TabsContent value="about" className="mt-6 flex flex-col xl:flex-row gap-6">
              <div className="flex-1 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>About Us Editor</CardTitle>
                    <CardDescription>Redesigned simple structure: Title, Rich Text, Image</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSaveAbout} className="space-y-4">
                      <div>
                        <Label htmlFor="about-title">Title</Label>
                        <Input 
                          id="about-title" 
                          value={aboutForm.title} 
                          onChange={(e) => setAboutForm({ ...aboutForm, title: e.target.value })} 
                          placeholder="e.g. Our Story"
                        />
                      </div>
                      
                      <div>
                        <Label>Content (Rich Text)</Label>
                        <div className="rich-editor-wrapper mt-1">
                          <ReactQuill
                            theme="snow"
                            value={aboutForm.content}
                            onChange={(content) => setAboutForm({ ...aboutForm, content })}
                            modules={quillModules}
                            formats={quillFormats}
                          />
                        </div>
                      </div>

                      <div>
                        <Label>About Image</Label>
                        <div className="mt-1 flex items-center gap-4">
                          <label className="flex flex-col items-center justify-center px-4 py-6 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary bg-secondary/20 transition">
                            <Upload className="w-6 h-6 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground mt-2">Upload Image</span>
                            <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                          </label>
                          {aboutImagePreview && (
                            <div className="relative w-36 h-24 border rounded overflow-hidden">
                              <img src={aboutImagePreview} alt="About preview" className="w-full h-full object-cover" />
                              <button
                                type="button"
                                onClick={() => {
                                  setAboutImagePreview(null);
                                  setAboutImageFile(null);
                                }}
                                className="absolute top-1 right-1 bg-background/80 hover:bg-background rounded-full p-1 shadow"
                              >
                                <X className="w-3.5 h-3.5 text-destructive" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      <Button type="submit" disabled={updateMutation.isPending}>
                        {updateMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                        Save Changes
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </div>

              {/* Live Preview Panel */}
              <div className="w-full xl:w-[480px]">
                <Card className="h-full border-primary/20 shadow-md">
                  <CardHeader className="bg-secondary/40 border-b">
                    <CardTitle className="text-sm flex items-center gap-2 text-primary">
                      <Eye className="w-4 h-4" /> Live Website Preview
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-6">
                    {aboutImagePreview && (
                      <div className="w-full h-56 rounded-xl overflow-hidden bg-muted">
                        <img src={aboutImagePreview} alt="About Page Image" className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div className="space-y-3">
                      <h1 className="text-3xl font-bold font-heading text-foreground tracking-tight">
                        {aboutForm.title || "About Us Title"}
                      </h1>
                      <div 
                        className="prose prose-sm dark:prose-invert text-foreground/80 max-w-none"
                        dangerouslySetInnerHTML={{ __html: aboutForm.content || "<p>Provide page content in the editor to see it here.</p>" }}
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* ════ CONTACT US TAB ════ */}
            <TabsContent value="contact" className="mt-6 flex flex-col xl:flex-row gap-6">
              <div className="flex-1 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Contact Details</CardTitle>
                    <CardDescription>Update physical store, emails, and social details</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSaveContact} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="storeName">Store Name</Label>
                        <Input id="storeName" value={contactForm.storeName} onChange={(e) => setContactForm({ ...contactForm, storeName: e.target.value })} placeholder="LM Shopping Mall" />
                      </div>
                      <div>
                        <Label htmlFor="contact-email">Email Address</Label>
                        <Input id="contact-email" value={contactForm.email} onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })} placeholder="contact@domain.com" />
                      </div>
                      <div>
                        <Label htmlFor="contact-mobile">Mobile Number</Label>
                        <Input id="contact-mobile" value={contactForm.mobile} onChange={(e) => setContactForm({ ...contactForm, mobile: e.target.value })} placeholder="+91 9876543210" />
                      </div>
                      <div>
                        <Label htmlFor="contact-alt-mobile">Alternate Mobile</Label>
                        <Input id="contact-alt-mobile" value={contactForm.alternateMobile} onChange={(e) => setContactForm({ ...contactForm, alternateMobile: e.target.value })} placeholder="+91 9998887776" />
                      </div>
                      <div>
                        <Label htmlFor="whatsapp">WhatsApp Number</Label>
                        <Input id="whatsapp" value={contactForm.whatsappNumber} onChange={(e) => setContactForm({ ...contactForm, whatsappNumber: e.target.value })} placeholder="+91 9876543210" />
                      </div>
                      <div>
                        <Label htmlFor="gmaps">Google Maps URL</Label>
                        <Input id="gmaps" value={contactForm.googleMapsUrl} onChange={(e) => setContactForm({ ...contactForm, googleMapsUrl: e.target.value })} placeholder="https://maps.google.com/..." />
                      </div>
                      <div className="md:col-span-2">
                        <Label htmlFor="address">Store Address</Label>
                        <Textarea id="address" value={contactForm.address} onChange={(e) => setContactForm({ ...contactForm, address: e.target.value })} placeholder="123 Shopping Plaza, City Centre..." rows={3} />
                      </div>
                      <div className="md:col-span-2">
                        <Button type="submit" disabled={updateMutation.isPending}>
                          {updateMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                          Save Contact Us
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </div>

              {/* Contact Live Preview */}
              <div className="w-full xl:w-[480px]">
                <Card className="h-full border-primary/20 shadow-md">
                  <CardHeader className="bg-secondary/40 border-b">
                    <CardTitle className="text-sm flex items-center gap-2 text-primary">
                      <Eye className="w-4 h-4" /> Live Website Preview
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold text-foreground">{contactForm.storeName || "Store Name"}</h2>
                      <p className="text-sm text-muted-foreground mt-1">Get in touch with us</p>
                    </div>

                    <div className="space-y-4">
                      {contactForm.address && (
                        <div className="flex gap-3 text-sm text-foreground/80">
                          <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          <div>
                            <p className="font-semibold text-foreground">Address</p>
                            <p>{contactForm.address}</p>
                          </div>
                        </div>
                      )}

                      {contactForm.email && (
                        <div className="flex gap-3 text-sm text-foreground/80">
                          <Mail className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          <div>
                            <p className="font-semibold text-foreground">Email</p>
                            <p>{contactForm.email}</p>
                          </div>
                        </div>
                      )}

                      {(contactForm.mobile || contactForm.alternateMobile) && (
                        <div className="flex gap-3 text-sm text-foreground/80">
                          <Phone className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          <div>
                            <p className="font-semibold text-foreground">Phone</p>
                            <p>{contactForm.mobile} {contactForm.alternateMobile ? `/ ${contactForm.alternateMobile}` : ""}</p>
                          </div>
                        </div>
                      )}

                      {contactForm.whatsappNumber && (
                        <div className="flex gap-3 text-sm text-foreground/80">
                          <Phone className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                          <div>
                            <p className="font-semibold text-foreground">WhatsApp</p>
                            <p>{contactForm.whatsappNumber}</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {contactForm.googleMapsUrl && (
                      <div className="border border-border rounded-lg overflow-hidden h-40 bg-muted flex items-center justify-center">
                        <p className="text-xs text-muted-foreground text-center px-4">
                          Google Map Integrated successfully.<br/>
                          <a href={contactForm.googleMapsUrl} target="_blank" rel="noreferrer" className="text-primary underline mt-1 block">View Live Maps</a>
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* ════ PRIVACY POLICY TAB ════ */}
            <TabsContent value="privacy-policy" className="mt-6 flex flex-col xl:flex-row gap-6">
              <div className="flex-1 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Privacy Policy Editor</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={(e) => { e.preventDefault(); handleSavePolicy("privacy-policy", privacyForm); }} className="space-y-4">
                      <div>
                        <Label htmlFor="privacy-title">Title</Label>
                        <Input id="privacy-title" value={privacyForm.title} onChange={(e) => setPrivacyForm({ ...privacyForm, title: e.target.value })} placeholder="Privacy Policy" />
                      </div>
                      <div>
                        <Label>Content (Rich Text)</Label>
                        <div className="rich-editor-wrapper mt-1">
                          <ReactQuill theme="snow" value={privacyForm.content} onChange={(content) => setPrivacyForm({ ...privacyForm, content })} modules={quillModules} formats={quillFormats} />
                        </div>
                      </div>
                      <Button type="submit" disabled={updateMutation.isPending}>
                        {updateMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                        Save Privacy Policy
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </div>

              {/* Preview */}
              <div className="w-full xl:w-[480px]">
                <Card className="h-full border-primary/20 shadow-md">
                  <CardHeader className="bg-secondary/40 border-b">
                    <CardTitle className="text-sm flex items-center gap-2 text-primary">
                      <Eye className="w-4 h-4" /> Live Website Preview
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    <h1 className="text-2xl font-bold text-foreground">{privacyForm.title || "Privacy Policy"}</h1>
                    <div className="prose prose-sm dark:prose-invert text-foreground/80 max-w-none" dangerouslySetInnerHTML={{ __html: privacyForm.content || "<p>Write policy to see live preview.</p>" }} />
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* ════ TERMS & CONDITIONS TAB ════ */}
            <TabsContent value="terms-conditions" className="mt-6 flex flex-col xl:flex-row gap-6">
              <div className="flex-1 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Terms & Conditions Editor</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={(e) => { e.preventDefault(); handleSavePolicy("terms-conditions", termsForm); }} className="space-y-4">
                      <div>
                        <Label htmlFor="terms-title">Title</Label>
                        <Input id="terms-title" value={termsForm.title} onChange={(e) => setTermsForm({ ...termsForm, title: e.target.value })} placeholder="Terms & Conditions" />
                      </div>
                      <div>
                        <Label>Content (Rich Text)</Label>
                        <div className="rich-editor-wrapper mt-1">
                          <ReactQuill theme="snow" value={termsForm.content} onChange={(content) => setTermsForm({ ...termsForm, content })} modules={quillModules} formats={quillFormats} />
                        </div>
                      </div>
                      <Button type="submit" disabled={updateMutation.isPending}>
                        {updateMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                        Save Terms
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </div>

              {/* Preview */}
              <div className="w-full xl:w-[480px]">
                <Card className="h-full border-primary/20 shadow-md">
                  <CardHeader className="bg-secondary/40 border-b">
                    <CardTitle className="text-sm flex items-center gap-2 text-primary">
                      <Eye className="w-4 h-4" /> Live Website Preview
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    <h1 className="text-2xl font-bold text-foreground">{termsForm.title || "Terms & Conditions"}</h1>
                    <div className="prose prose-sm dark:prose-invert text-foreground/80 max-w-none" dangerouslySetInnerHTML={{ __html: termsForm.content || "<p>Write terms to see live preview.</p>" }} />
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* ════ SHIPPING POLICY TAB ════ */}
            <TabsContent value="shipping-policy" className="mt-6 flex flex-col xl:flex-row gap-6">
              <div className="flex-1 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Shipping Policy Editor</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={(e) => { e.preventDefault(); handleSavePolicy("shipping-policy", shippingForm); }} className="space-y-4">
                      <div>
                        <Label htmlFor="shipping-title">Title</Label>
                        <Input id="shipping-title" value={shippingForm.title} onChange={(e) => setShippingForm({ ...shippingForm, title: e.target.value })} placeholder="Shipping Policy" />
                      </div>
                      <div>
                        <Label>Content (Rich Text)</Label>
                        <div className="rich-editor-wrapper mt-1">
                          <ReactQuill theme="snow" value={shippingForm.content} onChange={(content) => setShippingForm({ ...shippingForm, content })} modules={quillModules} formats={quillFormats} />
                        </div>
                      </div>
                      <Button type="submit" disabled={updateMutation.isPending}>
                        {updateMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                        Save Shipping Policy
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </div>

              {/* Preview */}
              <div className="w-full xl:w-[480px]">
                <Card className="h-full border-primary/20 shadow-md">
                  <CardHeader className="bg-secondary/40 border-b">
                    <CardTitle className="text-sm flex items-center gap-2 text-primary">
                      <Eye className="w-4 h-4" /> Live Website Preview
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    <h1 className="text-2xl font-bold text-foreground">{shippingForm.title || "Shipping Policy"}</h1>
                    <div className="prose prose-sm dark:prose-invert text-foreground/80 max-w-none" dangerouslySetInnerHTML={{ __html: shippingForm.content || "<p>Write policy to see live preview.</p>" }} />
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* ════ REFUND POLICY TAB ════ */}
            <TabsContent value="refund-policy" className="mt-6 flex flex-col xl:flex-row gap-6">
              <div className="flex-1 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Refund Policy Editor</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={(e) => { e.preventDefault(); handleSavePolicy("refund-policy", refundForm); }} className="space-y-4">
                      <div>
                        <Label htmlFor="refund-title">Title</Label>
                        <Input id="refund-title" value={refundForm.title} onChange={(e) => setRefundForm({ ...refundForm, title: e.target.value })} placeholder="Refund Policy" />
                      </div>
                      <div>
                        <Label>Content (Rich Text)</Label>
                        <div className="rich-editor-wrapper mt-1">
                          <ReactQuill theme="snow" value={refundForm.content} onChange={(content) => setRefundForm({ ...refundForm, content })} modules={quillModules} formats={quillFormats} />
                        </div>
                      </div>
                      <Button type="submit" disabled={updateMutation.isPending}>
                        {updateMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                        Save Refund Policy
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </div>

              {/* Preview */}
              <div className="w-full xl:w-[480px]">
                <Card className="h-full border-primary/20 shadow-md">
                  <CardHeader className="bg-secondary/40 border-b">
                    <CardTitle className="text-sm flex items-center gap-2 text-primary">
                      <Eye className="w-4 h-4" /> Live Website Preview
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    <h1 className="text-2xl font-bold text-foreground">{refundForm.title || "Refund Policy"}</h1>
                    <div className="prose prose-sm dark:prose-invert text-foreground/80 max-w-none" dangerouslySetInnerHTML={{ __html: refundForm.content || "<p>Write policy to see live preview.</p>" }} />
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </>
        )}
      </Tabs>
    </div>
  );
}
