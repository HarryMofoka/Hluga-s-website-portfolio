"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { CMSConfig } from "../../CMS/types";
import { defaultCMSConfig } from "../../CMS/utils/defaultData";

interface CMSContextType {
  config: CMSConfig;
  updateConfig: (updated: Partial<CMSConfig>) => void;
  publishToGit: (commitMessage: string) => Promise<void>;
  isAuthenticated: boolean;
  login: (passkey: string) => Promise<boolean>;
  logout: () => Promise<void>;
  isLoading: boolean;
}

const CMSContext = createContext<CMSContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = "hluga_cms_config_v2";

export const CMSProvider: React.FC<{
  children: React.ReactNode;
  initialConfig?: CMSConfig;
}> = ({ children, initialConfig }) => {
  const [config, setConfig] = useState<CMSConfig>(initialConfig ?? defaultCMSConfig);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const hydrateAuthenticatedCMS = useCallback(async () => {
    try {
      const [contentRes, themeRes, sectionsRes, analyticsRes] = await Promise.all([
        fetch("/api/cms/content"),
        fetch("/api/cms/theme"),
        fetch("/api/cms/sections"),
        fetch("/api/cms/analytics"),
      ]);

      const [contentData, themeData, sectionsData, analyticsData] = await Promise.all([
        contentRes.ok ? contentRes.json() : null,
        themeRes.ok ? themeRes.json() : null,
        sectionsRes.ok ? sectionsRes.json() : null,
        analyticsRes.ok ? analyticsRes.json() : null,
      ]);

      setConfig((prev) => ({
        ...prev,
        ...(contentData && !contentData.error
          ? {
              profile: contentData.profile || prev.profile,
              projects: contentData.projects || prev.projects,
              services: contentData.services || prev.services,
              experiences: contentData.experiences || prev.experiences,
              socials: contentData.socials || prev.socials,
              stats: contentData.stats || prev.stats,
            }
          : {}),
        ...(themeData?.theme ? { theme: themeData.theme } : {}),
        ...(sectionsData?.sections ? { sections: sectionsData.sections } : {}),
        ...(analyticsData?.analytics ? { analytics: analyticsData.analytics } : {}),
      }));
    } catch {
      // Fall back gracefully to initial server-rendered config
    }
  }, []);

  // Check CMS auth status on mount; fetch private CMS endpoints only when authenticated
  useEffect(() => {
    fetch("/api/cms/auth")
      .then((res) => (res.ok ? res.json() : { authenticated: false }))
      .then(async (data) => {
        const authed = Boolean(data?.authenticated);
        setIsAuthenticated(authed);
        if (authed) {
          await hydrateAuthenticatedCMS();
        }
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, [hydrateAuthenticatedCMS]);

  // Apply theme CSS custom properties dynamically to document root
  useEffect(() => {
    if (!config.theme) return;
    const root = document.documentElement;
    root.style.setProperty("--hl-page", config.theme.page);
    root.style.setProperty("--hl-ink", config.theme.ink);
    root.style.setProperty("--hl-ink-deep", config.theme.inkDeep);
    root.style.setProperty("--hl-cream", config.theme.cream);
    root.style.setProperty("--hl-muted", config.theme.muted);
    root.style.setProperty("--hl-accent", config.theme.accent);
  }, [config.theme]);

  const login = async (passkey: string): Promise<boolean> => {
    try {
      const res = await fetch("/api/cms/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passkey }),
      });
      if (res.ok) {
        setIsAuthenticated(true);
        await hydrateAuthenticatedCMS();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const logout = async () => {
    await fetch("/api/cms/auth", { method: "DELETE" }).catch(() => {});
    setIsAuthenticated(false);
  };

  const updateConfig = (updatedPartial: Partial<CMSConfig>) => {
    setConfig((prev) => {
      const nextConfig = { ...prev, ...updatedPartial };
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(nextConfig));
      } catch {
        // Ignore quota errors
      }

      fetch("/api/cms/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ config: nextConfig }),
      }).catch((e) => console.warn("Failed to persist content to API server", e));

      return nextConfig;
    });
  };

  const publishToGit = async (commitMessage: string) => {
    const res = await fetch("/api/cms/git", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ commitMessage, config }),
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.error || "Git publish failed");
    }
  };

  return (
    <CMSContext.Provider
      value={{
        config,
        updateConfig,
        publishToGit,
        isAuthenticated,
        login,
        logout,
        isLoading,
      }}
    >
      {children}
    </CMSContext.Provider>
  );
};

export const useCMS = () => {
  const ctx = useContext(CMSContext);
  if (!ctx) {
    throw new Error("useCMS must be used within a CMSProvider");
  }
  return ctx;
};
