
export interface SitePage {
  title: string;
  page: string;
}

export interface SitePages {
  site_pages: SitePage[];
}
export interface SiteSettings {
  theme: {
    lightMode: boolean;
  };
}
