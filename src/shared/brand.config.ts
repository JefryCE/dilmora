export const BRAND = {
  name: 'DILORA',
  legalProjectCode: 'DILORA',
  tagline: 'Inteligencia Conductual 3D e IA en WhatsApp · Selección Operativa Anti-Rotación',
  shortPromise: 'Evalúa cómo actúa tu próximo colaborador en 4 minutos desde WhatsApp, sin CVs engañosos ni sesgos.',
  founders: 'Jeferson Dilas Barra & Aaron Moran Tolentino',
  ods: ['ODS 8: Trabajo Decente y Crecimiento Económico', 'ODS 10: Reducción de las Desigualdades'],
  colors: {
    navy: '#0B192C',       // Confianza corporativa B2B y rigor científico
    slate: '#1E293B',      // Lectura ejecutiva de alto contraste
    emerald: '#00A878',    // Validación conductual positiva y ecosistema WhatsApp
    emeraldDark: '#047857',
    indigo: '#4F46E5',     // Motor espacial Web 3D e IA determinista
    amber: '#D97706',      // Atención preventiva (siempre acompañada de icono geométrico)
    surface: '#F8FAFC',    // Marfil clínico sin fatiga visual
    border: '#E2E8F0'
  },
  typography: {
    display: "'Plus Jakarta Sans', system-ui, sans-serif",
    sans: "'Inter', system-ui, sans-serif",
    mono: "'JetBrains Mono', monospace"
  },
  plans: [
    {
      id: 'STARTER',
      name: 'Plan Starter',
      priceUsd: 179,
      pricePen: 670,
      included3dAssessments: 150,
      fairUsePrefilterCap: 750, // 5x Fair Use Policy
      target: 'Medianas empresas (1 RUC · hasta 15 contrataciones/mes)'
    },
    {
      id: 'GROWTH',
      name: 'Plan Growth',
      priceUsd: 399,
      pricePen: 1490,
      included3dAssessments: 500,
      fairUsePrefilterCap: 2500, // 5x Fair Use Policy
      featured: true,
      target: 'Cadenas de retail, operadores logísticos y BPO (1 RUC)'
    },
    {
      id: 'CORPORATE_RPO',
      name: 'Plan Corporate / RPO',
      priceUsd: 890,
      pricePen: 3340,
      included3dAssessments: 1500,
      fairUsePrefilterCap: 7500,
      target: 'Corporativos (+500 empleados) y Consultoras Multi-RUC'
    }
  ]
} as const;
