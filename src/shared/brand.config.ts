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
      unitCostPen: 'S/ 4.46',
      usersIncluded: 'Hasta 2 reclutadores',
      branchesIncluded: 'Hasta 3 sedes operativas',
      slaLabel: 'Soporte corporativo en horario hábil',
      target: 'Medianas empresas (1 RUC · hasta 15 contrataciones/mes)',
      features: [
        'Hasta 750 pre-filtros de turno y cercanía incluidos sin recargo',
        'Enlaces ilimitados por WhatsApp, correo y bolsas de empleo ($0 costo por mensaje)',
        'Guion conversacional editable, auto-agenda de citas y Guía STAR',
        'Exportación estructurada Excel/CSV UTF-8 y Dossier PDF individual'
      ]
    },
    {
      id: 'GROWTH',
      name: 'Plan Growth',
      priceUsd: 399,
      pricePen: 1490,
      includedAssessments: 500,
      fairUsePrefilterCap: 2500,
      unitCostPen: 'S/ 2.98',
      usersIncluded: 'Hasta 8 usuarios (RR. HH. + Jefes de Tienda)',
      branchesIncluded: 'Hasta 20 sedes / centros de distribución',
      slaLabel: 'Onboarding asistido + Soporte prioritario < 4h',
      featured: true,
      target: 'Cadenas de retail, operadores logísticos, QSR y BPO (1 RUC)',
      features: [
        'Hasta 2,500 pre-filtros incluidos + Reserva de Talento activa 12 meses',
        'Personalización total de horarios, turnos y guiones IA por convocatoria',
        'Reporte Ejecutivo de Cohorte en PDF + Tablero Kanban y analítica por sede',
        'Webhooks / conector estándar con Buk, Rankmi y hojas corporativas'
      ]
    },
    {
      id: 'CORPORATE_RPO',
      name: 'Plan Corporate / RPO',
      priceUsd: 890,
      pricePen: 3340,
      includedAssessments: 1500,
      fairUsePrefilterCap: 7500,
      unitCostPen: 'S/ 2.22',
      usersIncluded: 'Usuarios ilimitados con roles RBAC y SSO',
      branchesIncluded: 'Sedes ilimitadas + Operación Multi-RUC',
      slaLabel: 'SLA 99.9% garantizado + Customer Success dedicado',
      target: 'Corporativos (+500 empleados) y Consultoras Multi-RUC',
      features: [
        'Hasta 7,500 pre-filtros mensuales + campañas masivas estacionales',
        'Gestión Multi-RUC / Marca empleadora por unidad de negocio o cliente',
        'Integración API REST bidireccional (SAP SuccessFactors, Workday, Rex+)',
        'Acuerdo DPA a medida, logs SHA-256 exportables y auditoría ARCO corporativa'
      ]
    }
  ]
} as const;
