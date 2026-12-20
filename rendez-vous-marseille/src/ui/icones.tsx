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
export const IconeMain = () => <Icone><path d="M9 11.5V5a1.8 1.8 0 0 1 3.6 0v5.5l4.8 1a2.3 2.3 0 0 1 1.8 2.7l-1 4.8a2.5 2.5 0 0 1-2.4 2H11a3 3 0 0 1-2.4-1.2L4.8 15a1.7 1.7 0 0 1 2.6-2.2L9 14.3" /></Icone>
export const IconeAstuce = () => <Icone><path d="M9.5 18h5M10.5 21h3M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z" /></Icone>
export const IconeErreur = () => <Icone><circle cx="12" cy="12" r="9" /><path d="M9 9l6 6M15 9l-6 6" /></Icone>
export const IconeFait = () => <Icone><path d="M5 12.5l4.5 4.5L19 7" /></Icone>
export const IconeChapitre = () => <Icone><path d="M12 6.5C9.5 4.8 6.5 4.5 3.5 5v13.5c3-.5 6-.2 8.5 1.5 2.5-1.7 5.5-2 8.5-1.5V5c-3-.5-6-.2-8.5 1.5zM12 6.5V20" /></Icone>
