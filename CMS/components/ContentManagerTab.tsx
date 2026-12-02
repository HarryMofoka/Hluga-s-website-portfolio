"use client";

import React, { useEffect, useState } from "react";
import { CMSConfig, ProjectItem, ServiceItem, ExperienceItem, SocialItem, StatItem } from "../types";
import { Plus, Trash2, Edit2, Save, User, Briefcase, Wrench, Calendar, Share2, Check } from "lucide-react";

interface ContentManagerTabProps {
  config: CMSConfig;
  onUpdate: (updated: Partial<CMSConfig>) => void;
}

export const ContentManagerTab: React.FC<ContentManagerTabProps> = ({ config, onUpdate }) => {
  const [subTab, setSubTab] = useState<"profile" | "projects" | "services" | "experience" | "socials">("profile");

  // Synced state hydrated from CMS config
  const [profileForm, setProfileForm] = useState(config.profile);
  const [projectsList, setProjectsList] = useState<ProjectItem[]>(config.projects);
  const [servicesList, setServicesList] = useState<ServiceItem[]>(config.services);
  const [experienceList, setExperienceList] = useState<ExperienceItem[]>(config.experiences);
  const [socialsList, setSocialsList] = useState<SocialItem[]>(config.socials);
  const [statsList, setStatsList] = useState<StatItem[]>(config.stats);

  useEffect(() => {
    setProfileForm(config.profile);
    setProjectsList(config.projects);
    setServicesList(config.services);
    setExperienceList(config.experiences);
    setSocialsList(config.socials);
    setStatsList(config.stats);
  }, [config]);

  const [editingProjectIndex, setEditingProjectIndex] = useState<number | null>(null);
  const [projectForm, setProjectForm] = useState<Partial<ProjectItem>>({
    title: "",
    slug: "",
    role: "",
    client: "",
    image: "/images/work-ecommerce.jpg",
    year: "2026",
    duration: "4 weeks",
    summary: "",
    problem: "",
    approach: "",
    outcome: "",
    stack: [],
    highlights: [],
    featured: true,
  });

  const [editingServiceIndex, setEditingServiceIndex] = useState<number | null>(null);
  const [serviceForm, setServiceForm] = useState<Partial<ServiceItem>>({
    name: "",
    slug: "",
    desc: "",
    intro: "",
    includes: [],
    tools: [],
  });

  const [editingExpIndex, setEditingExpIndex] = useState<number | null>(null);
  const [expForm, setExpForm] = useState<Partial<ExperienceItem>>({
    year: "",
    role: "",
    company: "",
    summary: "",
    points: [],
  });

  const [socialForm, setSocialForm] = useState<SocialItem>({ label: "", href: "" });
  const [editingSocialIndex, setEditingSocialIndex] = useState<number | null>(null);

  const [statForm, setStatForm] = useState<StatItem>({ num: "", label: "" });
  const [editingStatIndex, setEditingStatIndex] = useState<number | null>(null);

  const [savedSuccess, setSavedSuccess] = useState(false);

  const triggerSaveNotification = () => {
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  // Profile Save
  const handleSaveProfile = () => {
    onUpdate({ profile: profileForm });
    triggerSaveNotification();
  };

  // Project CRUD
  const handleSaveProject = () => {
    if (!projectForm.title?.trim()) return;
    const slug =
      projectForm.slug?.trim() ||
      projectForm.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const newProj: ProjectItem = {
      slug,
      title: projectForm.title.trim(),
      role: projectForm.role?.trim() || "Frontend Development",
      image: projectForm.image?.trim() || "/images/work-ecommerce.jpg",
      year: projectForm.year?.trim() || "2026",
      client: projectForm.client?.trim() || "Client Name",
      duration: projectForm.duration?.trim() || "4 weeks",
      stack: projectForm.stack && projectForm.stack.length > 0 ? projectForm.stack : ["React", "TypeScript"],
      summary: projectForm.summary?.trim() || "Project summary description",
      problem: projectForm.problem?.trim() || "Problem statement",
      approach: projectForm.approach?.trim() || "Approach taken",
      outcome: projectForm.outcome?.trim() || "Outcome achieved",
      highlights: projectForm.highlights?.length ? projectForm.highlights : ["Key deliverable"],
      metrics: projectForm.metrics?.length ? projectForm.metrics : [{ num: "100%", label: "Satisfaction" }],
      featured: projectForm.featured ?? true,
    };

    const updatedProjects =
      editingProjectIndex !== null
        ? projectsList.map((p, i) => (i === editingProjectIndex ? newProj : p))
        : [newProj, ...projectsList];

    setProjectsList(updatedProjects);
    onUpdate({ projects: updatedProjects });
    setEditingProjectIndex(null);
    setProjectForm({ title: "", slug: "", role: "", image: "/images/work-ecommerce.jpg", summary: "", problem: "", approach: "", outcome: "", featured: true });
    triggerSaveNotification();
  };

  const handleEditProject = (idx: number) => {
    setEditingProjectIndex(idx);
    setProjectForm(projectsList[idx]);
  };

  const handleDeleteProject = (idx: number) => {
    const updated = projectsList.filter((_, i) => i !== idx);
    setProjectsList(updated);
    onUpdate({ projects: updated });
    triggerSaveNotification();
  };

  // Service CRUD
  const handleSaveService = () => {
    if (!serviceForm.name?.trim()) return;
    const slug =
      serviceForm.slug?.trim() ||
      serviceForm.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const newService: ServiceItem = {
      slug,
      name: serviceForm.name.trim(),
      desc: serviceForm.desc?.trim() || "",
      intro: serviceForm.intro?.trim() || "",
      includes: serviceForm.includes?.length ? serviceForm.includes : ["Deliverable 1"],
      tools: serviceForm.tools?.length ? serviceForm.tools : ["React"],
    };

    const updated =
      editingServiceIndex !== null
        ? servicesList.map((s, i) => (i === editingServiceIndex ? newService : s))
        : [...servicesList, newService];

    setServicesList(updated);
    onUpdate({ services: updated });
    setEditingServiceIndex(null);
    setServiceForm({ name: "", slug: "", desc: "", intro: "", includes: [], tools: [] });
    triggerSaveNotification();
  };

  const handleEditService = (idx: number) => {
    setEditingServiceIndex(idx);
    setServiceForm(servicesList[idx]);
  };

  const handleDeleteService = (idx: number) => {
    const updated = servicesList.filter((_, i) => i !== idx);
    setServicesList(updated);
    onUpdate({ services: updated });
    triggerSaveNotification();
  };

  // Experience CRUD
  const handleSaveExperience = () => {
    if (!expForm.role?.trim()) return;
    const newExp: ExperienceItem = {
      year: expForm.year?.trim() || "2026",
      role: expForm.role.trim(),
      company: expForm.company?.trim() || "Company",
      summary: expForm.summary?.trim() || "",
      points: expForm.points?.length ? expForm.points : ["Key responsibility"],
    };

    const updated =
      editingExpIndex !== null
        ? experienceList.map((e, i) => (i === editingExpIndex ? newExp : e))
        : [newExp, ...experienceList];

    setExperienceList(updated);
    onUpdate({ experiences: updated });
    setEditingExpIndex(null);
    setExpForm({ year: "", role: "", company: "", summary: "", points: [] });
    triggerSaveNotification();
  };

  const handleEditExperience = (idx: number) => {
    setEditingExpIndex(idx);
    setExpForm(experienceList[idx]);
  };

  const handleDeleteExperience = (idx: number) => {
    const updated = experienceList.filter((_, i) => i !== idx);
    setExperienceList(updated);
    onUpdate({ experiences: updated });
    triggerSaveNotification();
  };

  // Socials CRUD
  const handleSaveSocial = () => {
    if (!socialForm.label.trim() || !socialForm.href.trim()) return;
    const nextItem: SocialItem = {
      label: socialForm.label.trim(),
      href: socialForm.href.trim(),
    };
    const updated =
      editingSocialIndex !== null
        ? socialsList.map((s, i) => (i === editingSocialIndex ? nextItem : s))
        : [...socialsList, nextItem];

    setSocialsList(updated);
    onUpdate({ socials: updated });
    setEditingSocialIndex(null);
    setSocialForm({ label: "", href: "" });
    triggerSaveNotification();
  };

  const handleDeleteSocial = (idx: number) => {
    const updated = socialsList.filter((_, i) => i !== idx);
    setSocialsList(updated);
    onUpdate({ socials: updated });
    triggerSaveNotification();
  };

  // Stats CRUD
  const handleSaveStat = () => {
    if (!statForm.num.trim() || !statForm.label.trim()) return;
    const nextItem: StatItem = {
      num: statForm.num.trim(),
      label: statForm.label.trim(),
    };
    const updated =
      editingStatIndex !== null
        ? statsList.map((s, i) => (i === editingStatIndex ? nextItem : s))
        : [...statsList, nextItem];

    setStatsList(updated);
    onUpdate({ stats: updated });
    setEditingStatIndex(null);
    setStatForm({ num: "", label: "" });
    triggerSaveNotification();
  };

  const handleDeleteStat = (idx: number) => {
    const updated = statsList.filter((_, i) => i !== idx);
    setStatsList(updated);
    onUpdate({ stats: updated });
    triggerSaveNotification();
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <div>
          <h1 style={{ fontSize: "1.6rem", fontWeight: 700, margin: 0 }}>Content Manager</h1>
          <p style={{ color: "var(--hl-muted)", fontSize: "0.9rem", margin: "0.25rem 0 0" }}>
            Edit profile bio, projects, services, experience, socials, and stats across the entire site.
          </p>
        </div>

        {savedSuccess && (
          <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", color: "#48bb78", fontWeight: 600, fontSize: "0.9rem" }}>
            <Check size={18} /> Changes saved
          </div>
        )}
      </div>

      {/* Sub Tabs */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.5rem", borderBottom: "1px solid var(--hl-line)", paddingBottom: "0.75rem" }}>
        <button className={`cms-tab-btn ${subTab === "profile" ? "active" : ""}`} onClick={() => setSubTab("profile")}>
          <User size={16} /> Profile &amp; Bio
        </button>
        <button className={`cms-tab-btn ${subTab === "projects" ? "active" : ""}`} onClick={() => setSubTab("projects")}>
          <Briefcase size={16} /> Projects ({projectsList.length})
        </button>
        <button className={`cms-tab-btn ${subTab === "services" ? "active" : ""}`} onClick={() => setSubTab("services")}>
          <Wrench size={16} /> Services ({servicesList.length})
        </button>
        <button className={`cms-tab-btn ${subTab === "experience" ? "active" : ""}`} onClick={() => setSubTab("experience")}>
          <Calendar size={16} /> Experience ({experienceList.length})
        </button>
        <button className={`cms-tab-btn ${subTab === "socials" ? "active" : ""}`} onClick={() => setSubTab("socials")}>
          <Share2 size={16} /> Socials &amp; Stats
        </button>
      </div>

      {/* PROFILE TAB */}
      {subTab === "profile" && (
        <div className="cms-card">
          <h2 className="cms-card-title">Personal Profile &amp; Identity</h2>
          <div className="cms-grid-2">
            <div className="cms-form-group">
              <label className="cms-label">Full Name</label>
              <input className="cms-input" value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} />
            </div>
            <div className="cms-form-group">
              <label className="cms-label">Brand Mark</label>
              <input className="cms-input" value={profileForm.brand} onChange={(e) => setProfileForm({ ...profileForm, brand: e.target.value })} />
            </div>
            <div className="cms-form-group">
              <label className="cms-label">Primary Role</label>
              <input className="cms-input" value={profileForm.role} onChange={(e) => setProfileForm({ ...profileForm, role: e.target.value })} />
            </div>
            <div className="cms-form-group">
              <label className="cms-label">Location</label>
              <input className="cms-input" value={profileForm.location} onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })} />
            </div>
            <div className="cms-form-group">
              <label className="cms-label">Contact Email</label>
              <input className="cms-input" value={profileForm.email} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} />
            </div>
            <div className="cms-form-group">
              <label className="cms-label">Company / Studio</label>
              <input className="cms-input" value={profileForm.company} onChange={(e) => setProfileForm({ ...profileForm, company: e.target.value })} />
            </div>
          </div>
          <div className="cms-form-group">
            <label className="cms-label">Hero Headline</label>
            <input className="cms-input" value={profileForm.headline} onChange={(e) => setProfileForm({ ...profileForm, headline: e.target.value })} />
          </div>
          <div className="cms-form-group">
            <label className="cms-label">About Bio</label>
            <textarea className="cms-textarea" value={profileForm.bio} onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })} />
          </div>
          <button className="cms-btn" onClick={handleSaveProfile}>
            <Save size={16} /> Save Profile Changes
          </button>
        </div>
      )}

      {/* PROJECTS TAB */}
      {subTab === "projects" && (
        <div className="cms-grid-2">
          <div className="cms-card">
            <h2 className="cms-card-title">
              {editingProjectIndex !== null ? "Edit Project" : "Add New Project"}
            </h2>
            <div className="cms-form-group">
              <label className="cms-label">Project Title</label>
              <input className="cms-input" value={projectForm.title || ""} onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })} placeholder="e.g. Fintech App" />
            </div>
            <div className="cms-grid-2">
              <div className="cms-form-group">
                <label className="cms-label">Role / Stack</label>
                <input className="cms-input" value={projectForm.role || ""} onChange={(e) => setProjectForm({ ...projectForm, role: e.target.value })} placeholder="e.g. React & Next.js" />
              </div>
              <div className="cms-form-group">
                <label className="cms-label">Year</label>
                <input className="cms-input" value={projectForm.year || ""} onChange={(e) => setProjectForm({ ...projectForm, year: e.target.value })} />
              </div>
            </div>
            <div className="cms-form-group">
              <label className="cms-label">Image Path</label>
              <input className="cms-input" value={projectForm.image || ""} onChange={(e) => setProjectForm({ ...projectForm, image: e.target.value })} placeholder="/images/work-ecommerce.jpg" />
            </div>
            <div className="cms-form-group">
              <label className="cms-label">Summary</label>
              <textarea className="cms-textarea" value={projectForm.summary || ""} onChange={(e) => setProjectForm({ ...projectForm, summary: e.target.value })} />
            </div>
            <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", marginBottom: "1rem" }}>
              <input
                id="proj-featured"
                type="checkbox"
                checked={projectForm.featured ?? true}
                onChange={(e) => setProjectForm({ ...projectForm, featured: e.target.checked })}
              />
              <label htmlFor="proj-featured" className="cms-label" style={{ margin: 0 }}>Featured on Home Page</label>
            </div>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button className="cms-btn" onClick={handleSaveProject}>
                <Plus size={16} /> {editingProjectIndex !== null ? "Update Project" : "Add Project"}
              </button>
              {editingProjectIndex !== null && (
                <button className="cms-btn cms-btn-outline" onClick={() => { setEditingProjectIndex(null); setProjectForm({}); }}>
                  Cancel
                </button>
              )}
            </div>
          </div>

          <div className="cms-card">
            <h2 className="cms-card-title">Existing Projects</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {projectsList.map((proj, idx) => (
                <div key={proj.slug} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.75rem", background: "var(--hl-bg-elevated)", borderRadius: 6 }}>
                  <div>
                    <strong>{proj.title}</strong>
                    <div style={{ fontSize: "0.8rem", color: "var(--hl-muted)" }}>
                      {proj.role} · {proj.year} {proj.featured ? "· Featured" : ""}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "0.4rem" }}>
                    <button className="cms-btn cms-btn-outline" onClick={() => handleEditProject(idx)} aria-label={`Edit ${proj.title}`}>
                      <Edit2 size={14} />
                    </button>
                    <button className="cms-btn cms-btn-outline" onClick={() => handleDeleteProject(idx)} aria-label={`Delete ${proj.title}`}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SERVICES TAB */}
      {subTab === "services" && (
        <div className="cms-grid-2">
          <div className="cms-card">
            <h2 className="cms-card-title">
              {editingServiceIndex !== null ? "Edit Service" : "Add New Service"}
            </h2>
            <div className="cms-form-group">
              <label className="cms-label">Service Name</label>
              <input className="cms-input" value={serviceForm.name || ""} onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })} />
            </div>
            <div className="cms-form-group">
              <label className="cms-label">Short Description</label>
              <input className="cms-input" value={serviceForm.desc || ""} onChange={(e) => setServiceForm({ ...serviceForm, desc: e.target.value })} />
            </div>
            <div className="cms-form-group">
              <label className="cms-label">Detailed Intro</label>
              <textarea className="cms-textarea" value={serviceForm.intro || ""} onChange={(e) => setServiceForm({ ...serviceForm, intro: e.target.value })} />
            </div>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button className="cms-btn" onClick={handleSaveService}>
                <Save size={16} /> {editingServiceIndex !== null ? "Update Service" : "Add Service"}
              </button>
              {editingServiceIndex !== null && (
                <button className="cms-btn cms-btn-outline" onClick={() => { setEditingServiceIndex(null); setServiceForm({}); }}>
                  Cancel
                </button>
              )}
            </div>
          </div>

          <div className="cms-card">
            <h2 className="cms-card-title">Existing Services</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {servicesList.map((srv, idx) => (
                <div key={srv.slug} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.75rem", background: "var(--hl-bg-elevated)", borderRadius: 6 }}>
                  <div>
                    <strong>{srv.name}</strong>
                    <div style={{ fontSize: "0.8rem", color: "var(--hl-muted)" }}>{srv.desc}</div>
                  </div>
                  <div style={{ display: "flex", gap: "0.4rem" }}>
                    <button className="cms-btn cms-btn-outline" onClick={() => handleEditService(idx)} aria-label={`Edit ${srv.name}`}>
                      <Edit2 size={14} />
                    </button>
                    <button className="cms-btn cms-btn-outline" onClick={() => handleDeleteService(idx)} aria-label={`Delete ${srv.name}`}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* EXPERIENCE TAB */}
      {subTab === "experience" && (
        <div className="cms-grid-2">
          <div className="cms-card">
            <h2 className="cms-card-title">
              {editingExpIndex !== null ? "Edit Experience" : "Add Experience"}
            </h2>
            <div className="cms-grid-2">
              <div className="cms-form-group">
                <label className="cms-label">Period / Year</label>
                <input className="cms-input" value={expForm.year || ""} onChange={(e) => setExpForm({ ...expForm, year: e.target.value })} placeholder="2025 - Present" />
              </div>
              <div className="cms-form-group">
                <label className="cms-label">Company</label>
                <input className="cms-input" value={expForm.company || ""} onChange={(e) => setExpForm({ ...expForm, company: e.target.value })} />
              </div>
            </div>
            <div className="cms-form-group">
              <label className="cms-label">Role</label>
              <input className="cms-input" value={expForm.role || ""} onChange={(e) => setExpForm({ ...expForm, role: e.target.value })} />
            </div>
            <div className="cms-form-group">
              <label className="cms-label">Summary</label>
              <textarea className="cms-textarea" value={expForm.summary || ""} onChange={(e) => setExpForm({ ...expForm, summary: e.target.value })} />
            </div>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button className="cms-btn" onClick={handleSaveExperience}>
                <Save size={16} /> {editingExpIndex !== null ? "Update Experience" : "Add Experience"}
              </button>
              {editingExpIndex !== null && (
                <button className="cms-btn cms-btn-outline" onClick={() => { setEditingExpIndex(null); setExpForm({}); }}>
                  Cancel
                </button>
              )}
            </div>
          </div>

          <div className="cms-card">
            <h2 className="cms-card-title">Experience Timeline</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {experienceList.map((exp, idx) => (
                <div key={`${exp.role}-${idx}`} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.75rem", background: "var(--hl-bg-elevated)", borderRadius: 6 }}>
                  <div>
                    <strong>{exp.role}</strong>
                    <div style={{ fontSize: "0.8rem", color: "var(--hl-muted)" }}>{exp.company} · {exp.year}</div>
                  </div>
                  <div style={{ display: "flex", gap: "0.4rem" }}>
                    <button className="cms-btn cms-btn-outline" onClick={() => handleEditExperience(idx)} aria-label={`Edit ${exp.role}`}>
                      <Edit2 size={14} />
                    </button>
                    <button className="cms-btn cms-btn-outline" onClick={() => handleDeleteExperience(idx)} aria-label={`Delete ${exp.role}`}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SOCIALS & STATS TAB */}
      {subTab === "socials" && (
        <div className="cms-grid-2">
          <div className="cms-card">
            <h2 className="cms-card-title">Social Links</h2>
            <div className="cms-form-group">
              <label className="cms-label">Label</label>
              <input className="cms-input" value={socialForm.label} onChange={(e) => setSocialForm({ ...socialForm, label: e.target.value })} placeholder="GitHub" />
            </div>
            <div className="cms-form-group">
              <label className="cms-label">URL</label>
              <input className="cms-input" value={socialForm.href} onChange={(e) => setSocialForm({ ...socialForm, href: e.target.value })} placeholder="https://github.com/HarryMofoka" />
            </div>
            <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
              <button className="cms-btn" onClick={handleSaveSocial}>
                <Save size={16} /> {editingSocialIndex !== null ? "Update Social" : "Add Social"}
              </button>
              {editingSocialIndex !== null && (
                <button className="cms-btn cms-btn-outline" onClick={() => { setEditingSocialIndex(null); setSocialForm({ label: "", href: "" }); }}>
                  Cancel
                </button>
              )}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {socialsList.map((soc, idx) => (
                <div key={`${soc.label}-${idx}`} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.6rem 0.75rem", background: "var(--hl-bg-elevated)", borderRadius: 6 }}>
                  <div>
                    <strong>{soc.label}</strong>
                    <div style={{ fontSize: "0.75rem", color: "var(--hl-muted)" }}>{soc.href}</div>
                  </div>
                  <div style={{ display: "flex", gap: "0.4rem" }}>
                    <button className="cms-btn cms-btn-outline" onClick={() => { setEditingSocialIndex(idx); setSocialForm(soc); }} aria-label={`Edit ${soc.label}`}>
                      <Edit2 size={14} />
                    </button>
                    <button className="cms-btn cms-btn-outline" onClick={() => handleDeleteSocial(idx)} aria-label={`Delete ${soc.label}`}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="cms-card">
            <h2 className="cms-card-title">Highlight Stats</h2>
            <div className="cms-form-group">
              <label className="cms-label">Metric Value</label>
              <input className="cms-input" value={statForm.num} onChange={(e) => setStatForm({ ...statForm, num: e.target.value })} placeholder="2025" />
            </div>
            <div className="cms-form-group">
              <label className="cms-label">Label</label>
              <input className="cms-input" value={statForm.label} onChange={(e) => setStatForm({ ...statForm, label: e.target.value })} placeholder="Sedibeng TVET College Graduate" />
            </div>
            <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
              <button className="cms-btn" onClick={handleSaveStat}>
                <Save size={16} /> {editingStatIndex !== null ? "Update Stat" : "Add Stat"}
              </button>
              {editingStatIndex !== null && (
                <button className="cms-btn cms-btn-outline" onClick={() => { setEditingStatIndex(null); setStatForm({ num: "", label: "" }); }}>
                  Cancel
                </button>
              )}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {statsList.map((st, idx) => (
                <div key={`${st.label}-${idx}`} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.6rem 0.75rem", background: "var(--hl-bg-elevated)", borderRadius: 6 }}>
                  <div>
                    <strong>{st.num}</strong> — {st.label}
                  </div>
                  <div style={{ display: "flex", gap: "0.4rem" }}>
                    <button className="cms-btn cms-btn-outline" onClick={() => { setEditingStatIndex(idx); setStatForm(st); }} aria-label={`Edit ${st.label}`}>
                      <Edit2 size={14} />
                    </button>
                    <button className="cms-btn cms-btn-outline" onClick={() => handleDeleteStat(idx)} aria-label={`Delete ${st.label}`}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
