import type { SettingSection } from "@/app/[locale]/app/settings/[[...section]]/SettingsPageIndex";

const route = {
  homepage() {
    return "/";
  },

  signin() {
    return "/signin";
  },

  terms_of_service() {
    return "/terms-of-service";
  },

  privacy_policy() {
    return "/privacy-policy";
  },

  app() {
    return "/app";
  },

  onboarding() {
    return "/registration";
  },

  today() {
    return `${this.app()}/today`;
  },

  upcoming() {
    return `${this.app()}/upcoming`;
  },

  calendar() {
    return `${this.app()}/calendar`;
  },

  settings(section?: SettingSection) {
    return `${this.app()}/settings${section ? `/${section}` : ""}`;
  },

  myProjects() {
    return `${this.app()}/projects`;
  },

  project(id: string) {
    return `${this.myProjects()}/${id}`;
  },

  noProject() {
    return `/no-project`;
  },

  archivedTasks() {
    return `${this.app()}/archived`;
  },
} as const;

export default route;
