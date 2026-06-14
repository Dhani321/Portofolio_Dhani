import React, { createContext, useContext, useState, useEffect } from "react";
import { getProfile, getImageUrl } from "../api";

const ProfileContext = createContext();

export const ProfileProvider = ({ children }) => {
  const [profile, setProfile] = useState({
    full_name: "Loading...",
    bio: "Loading...",
    github_url: "https://github.com/",
    linkedin_url: "https://linkedin.com/",
    instagram_url: "https://instagram.com/",
    youtube_url: "",
    tiktok_url: "",
    contact_email: "",
    cv_url: null,
    avatar_url: null,
  });

  const fetchProfile = async () => {
    try {
      const data = await getProfile();
      setProfile({
        full_name: data.full_name || "Portfolio",
        bio: data.bio || "",
        github_url: data.github_url || "https://github.com/",
        linkedin_url: data.linkedin_url || "https://linkedin.com/",
        instagram_url: data.instagram_url || "https://instagram.com/",
        youtube_url: data.youtube_url || "",
        tiktok_url: data.tiktok_url || "",
        contact_email: data.contact_email || "",
        cv_url: data.cv_url || null,
        avatar_url: data.avatar_url ? getImageUrl(data.avatar_url) : null,
      });

      // Update document title and favicon dynamically
      if (data.full_name) {
        document.title = `${data.full_name} | Portofolio`;
      }
      if (data.avatar_url) {
        const favicon = document.getElementById("dynamic-favicon");
        if (favicon) {
          favicon.href = getImageUrl(data.avatar_url);
        }
      }

    } catch (err) {
      console.error("Failed to fetch profile in Context", err);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  return (
    <ProfileContext.Provider value={{ ...profile, refreshProfile: fetchProfile }}>
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => useContext(ProfileContext);
