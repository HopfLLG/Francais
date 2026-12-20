const Icone = ({ children }: { children: React.ReactNode }) => (
  <svg className="icone" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
)
export const IconeCarnet = () => <Icone><path d="M6 3h12v18H6zM3 7h5M3 12h5M3 17h5M12 8h3M12 12h3" /></Icone>
export const IconeTelephone = () => <Icone><rect x="6.5" y="2" width="11" height="20" rx="2.5" /><path d="M11 18.5h2" /></Icone>
export const IconeMusique = ({ active }: { active: boolean }) => <Icone><path d={`M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z${active ? '' : 'M3 3l18 18'}`} /></Icone>
export const IconeNouvelle = () => <Icone><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5" /></Icone>
export const IconeFermer = () => <Icone><path d="M6 6l12 12M18 6L6 18" /></Icone>
export const IconeEnvoyer = () => <Icone><path d="M4 12L20 4l-5 16-3.5-6.5z" /></Icone>
export const IconeEcouter = () => <Icone><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" /></Icone>
export const IconeFait = () => <Icone><path d="M5 12.5l4.5 4.5L19 7" /></Icone>
