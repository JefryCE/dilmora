export const BRAND = {
  name: 'DILORA',
  legalProjectCode: 'DILORA',
  tagline: 'Reclutamiento Conversacional con IA · Enlaces Inteligentes por WhatsApp y Correo',
  shortPromise: 'Envía un enlace único por WhatsApp o correo y deja que nuestra IA filtre, evalúe criterio laboral, verifique documentos y agende entrevistas 24/7.',
  founders: 'Jeferson Dilas Barra & Aaron Moran Tolentino',
  ods: ['ODS 8: Trabajo Decente y Crecimiento Económico', 'ODS 10: Reducción de las Desigualdades'],
  colors: {
    navy: '#0B192C',
    slate: '#1E293B',
    emerald: '#00A878',
    emeraldDark: '#047857',
    indigo: '#4F46E5',
    amber: '#D97706',
    surface: '#F8FAFC',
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
      includedAssessments: 150,
      fairUsePrefilterCap: 750,
      target: 'Medianas empresas (1 RUC · hasta 15 contrataciones/mes)'
    },
    {
      id: 'GROWTH',
      name: 'Plan Growth',
      priceUsd: 399,
      pricePen: 1490,
      includedAssessments: 500,
      fairUsePrefilterCap: 2500,
      featured: true,
      target: 'Cadenas de retail, operadores logísticos y BPO (1 RUC)'
    },
    {
      id: 'CORPORATE_RPO',
      name: 'Plan Corporate / RPO',
      priceUsd: 890,
      pricePen: 3340,
      includedAssessments: 1500,
      fairUsePrefilterCap: 7500,
      target: 'Corporativos (+500 empleados) y Consultoras Multi-RUC'
    }
  ]
} as const;
