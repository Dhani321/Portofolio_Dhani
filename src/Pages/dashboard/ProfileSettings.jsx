import { useEffect, useState } from "react";
import { getProfile as fetchProfileApi, updateProfile as updateProfileApi, getImageUrl } from "../../api";
import { useProfile } from "../../components/ProfileContext";
import { User, ImagePlus, Save, Loader2, Github, Linkedin, Instagram, Youtube, Video, FileText, Mail } from "lucide-react";

const Card = ({ children, className = "" }) => (
  <div className={`relative group ${className}`}>
    <div className="absolute -inset-0.5 bg-gradient-to-r from-[#6366f1] to-[#a855f7] rounded-2xl blur opacity-10 group-hover:opacity-20 transition duration-500" />
    <div className="relative bg-white/5 backdrop-blur-xl border border-white/12 rounded-2xl p-6 h-full">
      {children}
    </div>
  </div>
);

const InputField = ({ label, name, value, onChange, placeholder, icon: Icon }) => (
  <div className="space-y-2">
    <label className="text-sm font-medium text-white/80">{label}</label>
    <div className="relative">
      {Icon && (
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Icon className="h-5 w-5 text-gray-400" />
        </div>
      )}
      <input
        type="text"
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full bg-[#0d0d22] border border-white/10 rounded-xl py-3 ${
          Icon ? "pl-10" : "pl-4"
        } pr-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-transparent transition-all`}
      />
    </div>
  </div>
);

export default function ProfileSettings() {
  const { refreshProfile } = useProfile();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [form, setForm] = useState({
    full_name: "",
    bio: "",
    github_url: "",
    linkedin_url: "",
    instagram_url: "",
    youtube_url: "",
    tiktok_url: "",
    contact_email: "",
  });
  
  const [file, setFile] = useState(null);
  const [cvFile, setCvFile] = useState(null);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await fetchProfileApi();
        setForm({
          full_name: data.full_name || "",
          bio: data.bio || "",
          github_url: data.github_url || "",
          linkedin_url: data.linkedin_url || "",
          instagram_url: data.instagram_url || "",
          youtube_url: data.youtube_url || "",
          tiktok_url: data.tiktok_url || "",
          contact_email: data.contact_email || "",
        });
        if (data.avatar_url) {
          setPreview(getImageUrl(data.avatar_url));
        }
      } catch (err) {
        console.error("Failed to load profile", err);
        setErrorMsg("Failed to load profile.");
      }
      setLoading(false);
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (f) {
      setFile(f);
      setPreview(URL.createObjectURL(f));
    }
  };

  const handleCvChange = (e) => {
    const f = e.target.files[0];
    if (f) {
      setCvFile(f);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      const formData = new FormData();
      formData.append("full_name", form.full_name);
      formData.append("bio", form.bio);
      formData.append("github_url", form.github_url);
      formData.append("linkedin_url", form.linkedin_url);
      formData.append("instagram_url", form.instagram_url);
      formData.append("youtube_url", form.youtube_url);
      formData.append("tiktok_url", form.tiktok_url);
      formData.append("contact_email", form.contact_email);
      if (file) {
        formData.append("avatar", file);
      }
      if (cvFile) {
        formData.append("cv", cvFile);
      }

      await updateProfileApi(formData);
      if (refreshProfile) {
        await refreshProfile();
      }
      setSuccessMsg("Profile saved successfully!");
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to save profile.");
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="relative">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-[#6366f1] to-[#a855f7] rounded-xl blur opacity-50" />
          <div className="relative w-9 h-9 bg-[#030014] rounded-xl border border-white/15 flex items-center justify-center">
            <User className="w-4 h-4 text-indigo-400" />
          </div>
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">
            Profile Settings
          </h1>
          <p className="text-gray-500 text-xs">
            Manage your personal information and social links
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 bg-green-500/10 border border-green-500/20 text-green-400 rounded-xl text-sm">
          {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-sm">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <Card className="space-y-8">
          {/* Avatar Section */}
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-full overflow-hidden bg-[#0d0d22] border-4 border-white/10 shrink-0">
              {preview ? (
                <img src={preview} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <User className="w-12 h-12 text-white/20" />
                </div>
              )}
              <label className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 hover:opacity-100 cursor-pointer transition-opacity">
                <ImagePlus className="w-8 h-8 text-white" />
                <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
              </label>
            </div>
            <div>
              <h3 className="text-white font-medium mb-1">Profile Photo</h3>
              <p className="text-sm text-gray-500 mb-3">
                Upload a professional photo or avatar. Max size: 5MB.
              </p>
              <label className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white cursor-pointer hover:bg-white/10 transition-colors">
                Choose Image
                <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
              </label>
            </div>
          </div>

          <div className="border-t border-white/10" />

          {/* Basic Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Basic Information</h3>
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80">Full Name</label>
              <input
                type="text"
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                placeholder="e.g. John Doe"
                className="w-full bg-[#0d0d22] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80">Bio / Description</label>
              <textarea
                name="bio"
                value={form.bio}
                onChange={handleChange}
                placeholder="Write a short description about yourself..."
                rows={4}
                className="w-full bg-[#0d0d22] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all resize-none"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80">Curriculum Vitae (CV) / Resume</label>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 px-4 py-2 bg-[#0d0d22] border border-white/10 rounded-xl text-sm text-gray-300 cursor-pointer hover:bg-white/5 transition-colors">
                  <FileText className="w-5 h-5 text-indigo-400" />
                  {cvFile ? cvFile.name : "Upload PDF"}
                  <input type="file" accept="application/pdf" onChange={handleCvChange} className="hidden" />
                </label>
                {cvFile && <span className="text-xs text-green-400">File selected</span>}
              </div>
              <p className="text-xs text-gray-500">Upload your CV in PDF format. It will be available for download on your About page.</p>
            </div>
          </div>

          <div className="border-t border-white/10" />

          {/* Contact Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Contact Information</h3>
            <div className="space-y-2">
              <InputField
                label="Contact Form Email or FormSubmit Token"
                name="contact_email"
                value={form.contact_email}
                onChange={handleChange}
                placeholder="e.g. email@gmail.com or f6040d2fc71..."
                icon={Mail}
              />
              <p className="text-xs text-gray-500 mt-1">
                Messages from the "Hubungi" form will be sent here. You can use your email OR a random string token from FormSubmit to hide your real email address.
              </p>
            </div>
          </div>

          <div className="border-t border-white/10" />

          {/* Social Links */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Social Media Links</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputField
                label="GitHub URL"
                name="github_url"
                value={form.github_url}
                onChange={handleChange}
                placeholder="https://github.com/username"
                icon={Github}
              />
              <InputField
                label="LinkedIn URL"
                name="linkedin_url"
                value={form.linkedin_url}
                onChange={handleChange}
                placeholder="https://linkedin.com/in/username"
                icon={Linkedin}
              />
              <InputField
                label="Instagram URL"
                name="instagram_url"
                value={form.instagram_url}
                onChange={handleChange}
                placeholder="https://instagram.com/username"
                icon={Instagram}
              />
              <InputField
                label="YouTube URL"
                name="youtube_url"
                value={form.youtube_url}
                onChange={handleChange}
                placeholder="https://youtube.com/@username"
                icon={Youtube}
              />
              <InputField
                label="TikTok URL"
                name="tiktok_url"
                value={form.tiktok_url}
                onChange={handleChange}
                placeholder="https://tiktok.com/@username"
                icon={Video}
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="relative group flex items-center gap-2 px-6 py-2.5 bg-indigo-500 hover:bg-indigo-600 rounded-xl text-white font-medium transition-colors disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Save className="w-5 h-5" />
              )}
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </Card>
      </form>
    </div>
  );
}
