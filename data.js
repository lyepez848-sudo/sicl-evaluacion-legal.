window.INITIAL_COMPLIANCE_DATA = {
  auditCycle: "2026-Q4",
  institutions: [
    {
      id: "inst-salud",
      code: "INST-01",
      name: "Ministerio de Salud Pública (Red Hospitalaria Nacional)",
      shortName: "Salud Pública",
      sector: "Sanidad, Bioseguridad, Farmacovigilancia y Datos Clínicos",
      officer: "Dra. Valeria Mendoza (Oficial de Cumplimiento Sanitario)",
      regulator: "Contraloría General · Superintendencia de Salud · Autoridad de Datos",
      scopeSummary: "18 hospitales · 42 centros primarios · 14,500 colaboradores · Presupuesto $185M USD/año",
      frameworks: [
        "Ley de Protección de Datos Clínicos y Confidencialidad",
        "Reglamento de Bioseguridad y Residuos Hospitalarios (D.S. 018-2024)",
        "Normativa Nacional de Farmacovigilancia y Cadena de Frío",
        "Ley de Contrataciones en Salud y Registro Sanitario"
      ],
      obligations: [
        {
          id: "SAL-01",
          norm: "Ley de Datos Clínicos · Art. 12-15",
          title: "Cifrado AES-256, control de acceso basado en roles (RBAC) y consentimiento informado en HCE",
          evidence: "Certificado de auditoría RBAC, matriz de permisos y logs de acceso Q4-2026",
          weight: 15,
          risk: "Crítico",
          periodicity: "Trimestral",
          verificationMethod: "Auditoría técnica TI + revisión muestral de historias clínicas",
          penaltyExposure: 95000,
          sanctionType: "Multa por brecha de datos sensibles + responsabilidad funcional",
          deadline: "2026-11-30",
          owner: "Dirección de TI Sanitaria",
          status: "cumple",
          finding: "Controles RBAC verificados en los 18 hospitales de la red; cifrado AES-256 activo en reposo y tránsito.",
          action: "Mantener revisión trimestral de privilegios médicos y revocación de cuentas inactivas.",
          checklist: [
            { text: "Cifrado AES-256 en base de datos clínica y respaldos", done: true },
            { text: "Autenticación por roles diferenciados (médico, enfermería, archivo)", done: true },
            { text: "Bitácora inmutable de consultas de historias clínicas", done: true }
          ]
        },
        {
          id: "SAL-02",
          norm: "Reglamento Bioseguridad · D.S. 018-2024 Art. 22",
          title: "Disposición certificada y cadena de custodia de residuos biocontaminados y punzocortantes",
          evidence: "Manifiestos de transporte autorizado EO-RS y actas de incineración/autoclave",
          weight: 15,
          risk: "Crítico",
          periodicity: "Mensual",
          verificationMethod: "Cruce de manifiestos de carga e inspección in situ de almacén temporal",
          penaltyExposure: 85000,
          sanctionType: "Multa sanitaria ambiental + clausura temporal de área de acopio",
          deadline: "2026-12-15",
          owner: "Unidad de Salud Ambiental",
          status: "parcial",
          finding: "Dos centros de atención primaria presentaron retrasos de 15 días en el registro de manifiestos mensuales.",
          action: "Digitalizar manifiestos de cadena de custodia y activar alerta mensual automática.",
          checklist: [
            { text: "Contrato vigente con operador autorizado EO-RS", done: true },
            { text: "Manifiestos firmados dentro de los 5 primeros días del mes en las 60 sedes", done: false },
            { text: "Trazabilidad de pesaje desde generación hasta disposición final", done: true }
          ]
        },
        {
          id: "SAL-03",
          norm: "Norma de Farmacovigilancia · Cap. IV Art. 19",
          title: "Notificación obligatoria de eventos adversos graves (ESAVI/RAM) en plazo máximo de 24 horas",
          evidence: "Acuses de recepción en Portal Nacional de Farmacovigilancia",
          weight: 15,
          risk: "Alto",
          periodicity: "Permanente",
          verificationMethod: "Reconciliación entre egresos de emergencia y portal de reportes",
          penaltyExposure: 45000,
          sanctionType: "Sanción regulatoria sanitaria y observación de auditoría clínica",
          deadline: "2026-12-10",
          owner: "Comité de Farmacovigilancia",
          status: "cumple",
          finding: "100% de reportes graves notificados dentro de las 24 h durante el trimestre evaluado.",
          action: "Continuar capacitaciones semestrales a jefaturas de farmacia y emergencias.",
          checklist: [
            { text: "Flujo de alerta 24/7 en unidades de emergencia y UCI", done: true },
            { text: "100% de notificaciones remitidas antes de 24 horas", done: true },
            { text: "Evaluación de causalidad documentada por comité técnico", done: true }
          ]
        },
        {
          id: "SAL-04",
          norm: "Ley de Contrataciones en Salud · Art. 41",
          title: "Validación de Registro Sanitario vigente y Buenas Prácticas de Almacenamiento (BPA) previo a adjudicación",
          evidence: "Expedientes de compra, consulta DIGEMID/Registro Sanitario y certificado BPA",
          weight: 15,
          risk: "Crítico",
          periodicity: "Por proceso",
          verificationMethod: "Revisión documental previa al devengado y control en ERP logístico",
          penaltyExposure: 120000,
          sanctionType: "Nulidad contractual + inmovilización de lote + responsabilidad administrativa",
          deadline: "2026-12-20",
          owner: "Gerencia de Abastecimiento",
          status: "nocumple",
          finding: "Se detectó 1 lote de insumos adquirido con renovación de registro sanitario en trámite sin resolución expresa.",
          action: "Inmovilizar lote pendiente, exigir resolución aprobada y bloquear órdenes sin validación automática.",
          checklist: [
            { text: "Validación automática de vigencia de Registro Sanitario en ERP", done: false },
            { text: "Certificado BPA vigente del proveedor adjudicado", done: true },
            { text: "Acta de recepción técnica firmada por químico farmacéutico", done: false }
          ]
        },
        {
          id: "SAL-05",
          norm: "Norma Técnica de Inmunizaciones · Art. 14",
          title: "Monitoreo continuo de cadena de frío (2 °C a 8 °C) en almacenes de biológicos y vacunas",
          evidence: "Registros de data loggers calibrados y alertas de temperatura",
          weight: 10,
          risk: "Alto",
          periodicity: "Diaria / Continua",
          verificationMethod: "Telemetría en tiempo real y certificados de calibración anuales",
          penaltyExposure: 40000,
          sanctionType: "Pérdida patrimonial de biológicos + responsabilidad por negligencia",
          deadline: "2026-12-18",
          owner: "Dirección de Almacén Central",
          status: "parcial",
          finding: "Red hospitalaria con telemetría activa, pero 3 centros periféricos aún dependen de registro manual en planilla.",
          action: "Instalar sensores IoT de respaldo y calibrar data loggers faltantes antes del 18/12/2026.",
          checklist: [
            { text: "Registro continuo 24/7 entre 2 °C y 8 °C en almacén central", done: true },
            { text: "Plan de contingencia eléctrica (grupo electrógeno) operativo", done: true },
            { text: "Sensores digitales calibrados en el 100% de postas periféricas", done: false }
          ]
        },
        {
          id: "SAL-06",
          norm: "Reglamento de Establecimientos de Salud · Art. 8",
          title: "Categorización y habilitación sanitaria vigente de UCI, quirófanos y bancos de sangre",
          evidence: "Resoluciones de categorización vigente e informes de control de calidad",
          weight: 10,
          risk: "Alto",
          periodicity: "Anual",
          verificationMethod: "Verificación de resoluciones y auditoría de infraestructura crítica",
          penaltyExposure: 55000,
          sanctionType: "Suspensión de servicios críticos de alta complejidad",
          deadline: "2026-12-08",
          owner: "Dirección de Servicios de Salud",
          status: "cumple",
          finding: "Las 18 unidades hospitalarias mantienen categorización vigente sin observaciones estructurales.",
          action: "Programar renovaciones con 90 días de antelación para 2027.",
          checklist: [
            { text: "Resoluciones vigentes en los 18 hospitales", done: true },
            { text: "Acreditación de bancos de sangre y control serológico", done: true }
          ]
        },
        {
          id: "SAL-07",
          norm: "Ley de Transparencia · Art. 8",
          title: "Publicación mensual de stock crítico y precios de referencia de medicamentos esenciales",
          evidence: "Portal de Datos Abiertos actualizado al último cierre mensual",
          weight: 10,
          risk: "Medio",
          periodicity: "Mensual",
          verificationMethod: "Inspección de portal público y comparación con cierre contable",
          penaltyExposure: 15000,
          sanctionType: "Amonestación de Transparencia y multa administrativa",
          deadline: "2026-12-05",
          owner: "Oficina de Transparencia",
          status: "cumple",
          finding: "Tablero público actualizado al 01/12/2026 con trazabilidad de precios unitarios.",
          action: "Automatizar publicación directa desde ERP hospitalario.",
          checklist: [
            { text: "Listado de medicamentos esenciales actualizado", done: true },
            { text: "Precios unitarios y proveedor adjudicado visibles al público", done: true }
          ]
        },
        {
          id: "SAL-08",
          norm: "Directiva de Abastecimiento Crítico · Art. 6",
          title: "Reserva estratégica mínima de 45 días de insumos esenciales y plan de contingencia epidemiológica",
          evidence: "Reporte de cobertura de stock y plan aprobado por Comité de Emergencias",
          weight: 10,
          risk: "Medio",
          periodicity: "Trimestral",
          verificationMethod: "Cruce de inventarios y cálculo de consumo promedio mensual",
          penaltyExposure: 25000,
          sanctionType: "Observación de Contraloría por riesgo de desabastecimiento",
          deadline: "2026-12-28",
          owner: "Comité de Abastecimiento",
          status: "cumple",
          finding: "Cobertura promedio de 52 días en catálogo crítico de emergencia.",
          action: "Mantener umbral de reposición automática en 45 días.",
          checklist: [
            { text: "Stock >= 45 días en oxígeno, antibióticos y EPP", done: true },
            { text: "Plan de compras de emergencia actualizado", done: true }
          ]
        }
      ]
    },
    {
      id: "inst-finanzas",
      code: "INST-02",
      name: "Superintendencia Financiera y Banca Pública",
      shortName: "Superintendencia Financiera",
      sector: "Banca Pública, PLA/FT, Basilea III y Ciberseguridad Financiera",
      officer: "Lic. Rodrigo Salvatierra (Oficial de Cumplimiento PLA/FT)",
      regulator: "Unidad de Inteligencia Financiera (UIF) · Banco Central · Autoridad Cyber",
      scopeSummary: "1 banco estatal · 64 agencias · 320,000 clientes activos · Cartera $1,420M USD",
      frameworks: [
        "Ley contra el Lavado de Activos y Financiamiento del Terrorismo (GAFI)",
        "Normativa de Reportes ROS ante Unidad de Inteligencia Financiera",
        "Reglamento de Ciberseguridad y Resiliencia Operacional Bancaria",
        "Norma de Gobierno Corporativo y Protección al Usuario Financiero"
      ],
      obligations: [
        {
          id: "FIN-01",
          norm: "Ley PLA/FT · Art. 9 y Rec. 10-12 GAFI",
          title: "Debida diligencia reforzada (EDD) para Personas Expuestas Políticamente (PEP) y beneficiario final",
          evidence: "Expedientes KYC/EDD aprobados y validación diaria en listas OFAC/ONU",
          weight: 20,
          risk: "Crítico",
          periodicity: "Permanente",
          verificationMethod: "Muestreo de expedientes PEP y prueba de motor de screening",
          penaltyExposure: 250000,
          sanctionType: "Multa severa UIF + observación de corresponsalía internacional",
          deadline: "2026-11-28",
          owner: "Unidad de Prevención de Lavado",
          status: "cumple",
          finding: "Cobertura del 100% en clientes PEP activos con aprobación de alta gerencia y origen de fondos verificado.",
          action: "Reevaluación anual automática de matriz de riesgo PEP.",
          checklist: [
            { text: "Identificación de beneficiario final hasta 10% de participación", done: true },
            { text: "Aprobación escrita de gerencia para vinculación PEP", done: true },
            { text: "Screening diario automático contra listas restrictivas", done: true }
          ]
        },
        {
          id: "FIN-02",
          norm: "Normativa UIF · Res. 044-2025 Art. 7",
          title: "Análisis de alertas y remisión oportuna de Reportes de Operaciones Sospechosas (ROS) en <= 48 h",
          evidence: "Acuses electrónicos UIF y bitácora de alertas inusuales analizadas",
          weight: 15,
          risk: "Crítico",
          periodicity: "Continua",
          verificationMethod: "Trazabilidad de tiempos entre alerta, dictamen y envío ROS",
          penaltyExposure: 200000,
          sanctionType: "Sanción pecuniaria UIF + responsabilidad directa del Oficial",
          deadline: "2026-12-12",
          owner: "Oficialía de Cumplimiento",
          status: "cumple",
          finding: "42 alertas escaladas y 11 ROS remitidos sin observaciones de extemporaneidad.",
          action: "Ajustar umbrales de monitoreo de transferencias transfronterizas.",
          checklist: [
            { text: "SLA de análisis menor a 48 horas desde confirmación de sospecha", done: true },
            { text: "Reserva de confidencialidad (prohibición de tipping-off)", done: true }
          ]
        },
        {
          id: "FIN-03",
          norm: "Reglamento Ciberseguridad · Art. 19-21",
          title: "Pruebas de penetración semestrales, autenticación multifactor (MFA) y cifrado mTLS en APIs",
          evidence: "Informe de Pentesting externo, remediación de hallazgos críticos y reporte IAM",
          weight: 15,
          risk: "Crítico",
          periodicity: "Semestral",
          verificationMethod: "Auditoría técnica ética (Red Team) + revisión de arquitectura IAM",
          penaltyExposure: 180000,
          sanctionType: "Multa regulatoria + restricción de canales digitales",
          deadline: "2026-12-18",
          owner: "CISO / Seguridad Informática",
          status: "parcial",
          finding: "MFA activo para usuarios finales, pero 2 APIs legadas de corresponsalía aún dependen de rotación manual de tokens.",
          action: "Migrar las 2 APIs de corresponsalía a OAuth2 + mTLS antes del 18/12/2026.",
          checklist: [
            { text: "MFA obligatorio en banca web, móvil y accesos privilegiados", done: true },
            { text: "Pentesting semestral sin vulnerabilidades críticas abiertas", done: true },
            { text: "Autenticación mutua mTLS en el 100% de APIs de corresponsalía", done: false }
          ]
        },
        {
          id: "FIN-04",
          norm: "Norma Prudencial Basilea III · Art. 5",
          title: "Cumplimiento de encaje legal, ratio de capital global (>= 10%) y límites de concentración",
          evidence: "Reportes prudenciales diarios y estados financieros auditados",
          weight: 10,
          risk: "Alto",
          periodicity: "Mensual",
          verificationMethod: "Validación actuarial y conciliación con Banco Central",
          penaltyExposure: 110000,
          sanctionType: "Intervención preventiva o multa prudencial",
          deadline: "2026-12-06",
          owner: "Gerencia de Riesgos y Tesorería",
          status: "cumple",
          finding: "Ratio de capital global en 13.4% y encaje legal cubierto sin déficits.",
          action: "Mantener pruebas de estrés trimestrales de liquidez.",
          checklist: [
            { text: "Ratio de capital global >= 10% regulatorio", done: true },
            { text: "Límite por grupo económico dentro de tope legal", done: true }
          ]
        },
        {
          id: "FIN-05",
          norm: "Norma Gobierno Corporativo · Art. 7",
          title: "Independencia formal del Oficial de Cumplimiento y reporte directo al Directorio",
          evidence: "Actas de Directorio Q1-Q4, estatuto y organigrama aprobado",
          weight: 10,
          risk: "Alto",
          periodicity: "Anual",
          verificationMethod: "Revisión de actas societarias y línea jerárquica",
          penaltyExposure: 50000,
          sanctionType: "Observación grave de gobernanza corporativa",
          deadline: "2026-12-01",
          owner: "Secretaría General",
          status: "cumple",
          finding: "Oficialía reporta directamente al Comité de Auditoría y Cumplimiento sin conflictos comerciales.",
          action: "Documentar evaluación anual de desempeño por el Comité.",
          checklist: [
            { text: "Sin dependencia de gerencia comercial o negocios", done: true },
            { text: "Presupuesto autónomo asignado para el ciclo 2027", done: true }
          ]
        },
        {
          id: "FIN-06",
          norm: "Reglamento de Atención al Usuario · Art. 14",
          title: "Resolución motivada de reclamos de usuarios financieros dentro de 15 días hábiles",
          evidence: "Sistema de tickets, cartas de respuesta notificadas y reporte trimestral",
          weight: 10,
          risk: "Medio",
          periodicity: "Mensual",
          verificationMethod: "Auditoría de SLA de cierre en libro de reclamaciones digital",
          penaltyExposure: 35000,
          sanctionType: "Multa de protección al consumidor financiero",
          deadline: "2026-12-21",
          owner: "Defensoría del Cliente",
          status: "parcial",
          finding: "94% de reclamos resueltos en plazo; 18 casos de contracargos internacionales excedieron 15 días.",
          action: "Implementar flujo prioritario para reclamos con redes de tarjetas en día 10.",
          checklist: [
            { text: "Canal digital y presencial con código de seguimiento", done: true },
            { text: "100% de casos resueltos en <= 15 días hábiles", done: false }
          ]
        },
        {
          id: "FIN-07",
          norm: "Ley de Transparencia Financiera · Art. 3",
          title: "Publicación clara de TEA/TCEA, comisiones y simulador en contratos de adhesión",
          evidence: "Tarifario web vigente y auditoría de contratos tipo aprobados",
          weight: 10,
          risk: "Medio",
          periodicity: "Trimestral",
          verificationMethod: "Verificación de contratos y simulador en web/agencias",
          penaltyExposure: 25000,
          sanctionType: "Sanción por cláusulas abusivas o falta de transparencia",
          deadline: "2026-12-22",
          owner: "Gerencia Legal de Productos",
          status: "cumple",
          finding: "Contratos homologados con hoja resumen y simulador de costos totales visible.",
          action: "Sin brechas detectadas.",
          checklist: [
            { text: "Hoja resumen firmada previo al desembolso", done: true },
            { text: "Tarifario actualizado en todas las agencias", done: true }
          ]
        },
        {
          id: "FIN-08",
          norm: "Norma de Continuidad de Negocio · Art. 11",
          title: "Pruebas semestrales de Plan de Continuidad (BCP) y Recuperación ante Desastres (DRP) < 2 h",
          evidence: "Acta de simulacro de conmutación a sitio alterno y métricas RTO/RPO",
          weight: 10,
          risk: "Bajo",
          periodicity: "Semestral",
          verificationMethod: "Observación de ejercicio de conmutación tecnológica",
          penaltyExposure: 30000,
          sanctionType: "Observación de riesgo operacional",
          deadline: "2026-12-15",
          owner: "Gerencia de Continuidad Operativa",
          status: "cumple",
          finding: "Prueba de noviembre alcanzó RTO de 1h 18m para core bancario y pagos.",
          action: "Mantener calendario semestral 2027.",
          checklist: [
            { text: "RTO comprobado menor a 2 horas", done: true },
            { text: "Sitio alterno replicado en tiempo real", done: true }
          ]
        }
      ]
    },
    {
      id: "inst-ambiente",
      code: "INST-03",
      name: "Autoridad Ambiental y Gestión Hídrica",
      shortName: "Autoridad Ambiental",
      sector: "Licenciamiento Ambiental, Consulta Previa, Agua y Fiscalización",
      officer: "Ing. Camila Paredes (Directora de Normativa Ambiental)",
      regulator: "Ministerio del Ambiente · Tribunal Ambiental · Defensoría del Pueblo",
      scopeSummary: "14 cuencas hidrográficas · 38 proyectos de obra · 210 concesiones hídricas supervisadas",
      frameworks: [
        "Ley General del Ambiente y Sistema de Evaluación de Impacto (SEIA)",
        "Convenio 169 OIT (Consulta Previa Libre e Informada)",
        "Norma de Límites Máximos Permisibles (LMP) y Estándares de Calidad",
        "Ley de Recursos Hídricos y Pasivos Ambientales"
      ],
      obligations: [
        {
          id: "AMB-01",
          norm: "Ley General del Ambiente · Art. 24",
          title: "Certificación Ambiental (EIA) aprobada previo al inicio de obras públicas o movimientos de tierra",
          evidence: "Resoluciones EIA aprobadas, adendas e inspecciones georreferenciadas",
          weight: 20,
          risk: "Crítico",
          periodicity: "Por proyecto",
          verificationMethod: "Inspección satelital/campo y cotejo contra resolución EIA",
          penaltyExposure: 160000,
          sanctionType: "Paralización de obra + multa grave ambiental + nulidad de licencia",
          deadline: "2026-12-08",
          owner: "Dirección de Evaluación Ambiental",
          status: "parcial",
          finding: "Un proyecto de ampliación vial inició movimiento de tierras preliminar con expediente de modificación EIA aún en revisión.",
          action: "Emitir medida preventiva de paralización parcial hasta aprobar adenda de impacto.",
          checklist: [
            { text: "100% de proyectos con resolución EIA previa a ejecución", done: false },
            { text: "Coincidencia entre área intervenida y polígono aprobado", done: true }
          ]
        },
        {
          id: "AMB-02",
          norm: "Convenio 169 OIT · Art. 6 y Ley de Consulta",
          title: "Protocolo completo de Consulta Previa libre e informada en zonas de influencia indígena",
          evidence: "Actas de acuerdos, convocatorias en lengua originaria y registro de participantes",
          weight: 20,
          risk: "Crítico",
          periodicity: "Por concesión",
          verificationMethod: "Verificación de las 7 etapas del protocolo con veeduría intercultural",
          penaltyExposure: 210000,
          sanctionType: "Nulidad judicial de concesión + conflicto socioambiental",
          deadline: "2026-12-20",
          owner: "Oficina de Diálogo Socioambiental",
          status: "nocumple",
          finding: "Falta acreditar etapa de evaluación interna y traducción intercultural en 1 concesión hídrica regional.",
          action: "Suspender otorgamiento definitivo e iniciar fase informativa con intérpretes acreditados.",
          checklist: [
            { text: "Mapeo antropológico de pueblos en área de influencia", done: true },
            { text: "Material informativo traducido y validado culturalmente", done: false },
            { text: "Acta de consulta suscrita previa a resolución administrativa", done: false }
          ]
        },
        {
          id: "AMB-03",
          norm: "Norma LMP · D.S. 011-2023 Art. 9",
          title: "Monitoreo trimestral de efluentes y emisiones dentro de Límites Máximos Permisibles",
          evidence: "Informes de ensayo emitidos por laboratorio acreditado ISO/IEC 17025",
          weight: 15,
          risk: "Alto",
          periodicity: "Trimestral",
          verificationMethod: "Análisis de laboratorio acreditado y cadena de custodia",
          penaltyExposure: 75000,
          sanctionType: "Multa por excedencia de LMP + medida correctiva obligatoria",
          deadline: "2026-12-15",
          owner: "Subdirección de Fiscalización",
          status: "cumple",
          finding: "Muestreos en 14 cuencas y estaciones de monitoreo dentro de parámetros normativos.",
          action: "Publicar resultados en visor georreferenciado ciudadano.",
          checklist: [
            { text: "Laboratorio con acreditación ISO/IEC 17025 vigente", done: true },
            { text: "Cero excedencias en parámetros críticos (metales, DBO, pH)", done: true }
          ]
        },
        {
          id: "AMB-04",
          norm: "Ley de Recursos Hídricos · Art. 50-53",
          title: "Registro de derechos de uso de agua, caudal ecológico mínimo y calibración de caudalímetros",
          evidence: "Registro Nacional de Derechos Hídricos y certificados de telemetría",
          weight: 15,
          risk: "Alto",
          periodicity: "Trimestral",
          verificationMethod: "Aforo hidráulico en bocatomas y lectura telemétrica",
          penaltyExposure: 55000,
          sanctionType: "Multa hídrica + revocatoria parcial de licencia de uso",
          deadline: "2026-12-28",
          owner: "Dirección de Gestión Hídrica",
          status: "parcial",
          finding: "82% de juntas de usuarios cuentan con caudalímetros calibrados; 18% pendiente de verificación.",
          action: "Completar calibración e inspección en 6 distritos de riego.",
          checklist: [
            { text: "Caudal ecológico mínimo respetado en las 14 cuencas", done: true },
            { text: "100% de juntas con caudalímetros calibrados y reportando", done: false }
          ]
        },
        {
          id: "AMB-05",
          norm: "Reglamento de Cierre y Garantías · Art. 18",
          title: "Garantías financieras vigentes para planes de cierre ambiental en obras y concesiones",
          evidence: "Pólizas de caución o cartas fianza custodiadas en Tesorería",
          weight: 10,
          risk: "Alto",
          periodicity: "Anual",
          verificationMethod: "Arqueo de garantías vigentes y cálculo actualizado de cierre",
          penaltyExposure: 65000,
          sanctionType: "Suspensión de actividades por falta de cobertura de cierre",
          deadline: "2026-12-12",
          owner: "Dirección de Administración Ambiental",
          status: "cumple",
          finding: "100% de proyectos obligados mantienen garantías financieras vigentes al 2027.",
          action: "Automatizar alerta de vencimiento de pólizas a 60 días.",
          checklist: [
            { text: "Cobertura financiera >= 100% del presupuesto de cierre aprobado", done: true },
            { text: "Custodia física/digital validada", done: true }
          ]
        },
        {
          id: "AMB-06",
          norm: "Ley de Pasivos Ambientales · Art. 12",
          title: "Ejecución de planes de remediación sobre pasivos ambientales de alto riesgo priorizados",
          evidence: "Actas de avance de remediación y monitoreo post-cierre",
          weight: 10,
          risk: "Medio",
          periodicity: "Semestral",
          verificationMethod: "Inspección técnica de campo y verificación presupuestal",
          penaltyExposure: 45000,
          sanctionType: "Responsabilidad institucional por omisión de tutela ambiental",
          deadline: "2026-12-30",
          owner: "Unidad de Remediación Ambiental",
          status: "nocumple",
          finding: "Dos pasivos minero-hidrológicos priorizados no iniciaron contratación de obra de remediación en el segundo semestre.",
          action: "Aprobar expediente técnico de emergencia y lanzar proceso de adjudicación en enero 2027.",
          checklist: [
            { text: "Inventario priorizado actualizado", done: true },
            { text: "Ejecución física conforme a cronograma aprobado", done: false }
          ]
        },
        {
          id: "AMB-07",
          norm: "Normativa de Acceso a Información Ambiental · Art. 7",
          title: "Publicación abierta de sanciones ambientales firmes, multas y resoluciones de remediación",
          evidence: "Registro Público de Infractores Ambientales en portal institucional",
          weight: 5,
          risk: "Medio",
          periodicity: "Semanal",
          verificationMethod: "Cotejo entre resoluciones firmes y portal abierto",
          penaltyExposure: 12000,
          sanctionType: "Observación por incumplimiento de transparencia ambiental",
          deadline: "2026-12-10",
          owner: "Secretaría de Fiscalización",
          status: "cumple",
          finding: "Registro público actualizado semanalmente con resoluciones consentidas.",
          action: "Mantener sincronización con módulo de cobranza coactiva.",
          checklist: [
            { text: "Publicación dentro de 5 días tras quedar firme la resolución", done: true }
          ]
        },
        {
          id: "AMB-08",
          norm: "Decreto de Ecoeficiencia Pública · Art. 4",
          title: "Medición anual de huella de carbono institucional y plan de reducción energética",
          evidence: "Certificado de reporte anual de huella de carbono",
          weight: 5,
          risk: "Bajo",
          periodicity: "Anual",
          verificationMethod: "Revisión de inventario de emisiones Alcance 1 y 2",
          penaltyExposure: 8000,
          sanctionType: "Observación administrativa de ecoeficiencia",
          deadline: "2026-12-29",
          owner: "Comité de Ecoeficiencia",
          status: "cumple",
          finding: "Inventario 2026 verificado con reducción del 6% en consumo eléctrico.",
          action: "Postular al nivel de verificación externa en 2027.",
          checklist: [
            { text: "Reporte anual registrado en plataforma nacional", done: true }
          ]
        }
      ]
    },
    {
      id: "inst-trabajo",
      code: "INST-04",
      name: "Ministerio de Trabajo, Empleo y Seguridad Social",
      shortName: "Trabajo y SST",
      sector: "Derechos Laborales, Seguridad Ocupacional (SST) y Previsión Social",
      officer: "Abg. Mateo Echeverría (Inspector General de Cumplimiento)",
      regulator: "Superintendencia de Fiscalización Laboral · Seguridad Social",
      scopeSummary: "9 sedes regionales · 4,800 servidores y contratistas · 12 unidades inspectivas",
      frameworks: [
        "Ley de Seguridad y Salud en el Trabajo (SST) y Matriz IPERC",
        "Ley de Prevención y Sanción del Hostigamiento Sexual y Laboral",
        "Ley de Igualdad Salarial y Cuota de Inclusión Laboral",
        "Código de Trabajo y Régimen de Seguridad Social"
      ],
      obligations: [
        {
          id: "TRA-01",
          norm: "Ley SST · Art. 29-32 y 49",
          title: "Comités Paritarios SST operativos, matriz IPERC vigente y exámenes médicos ocupacionales",
          evidence: "Actas de elección paritaria, matriz IPERC firmada y certificados EMO",
          weight: 20,
          risk: "Crítico",
          periodicity: "Trimestral",
          verificationMethod: "Inspección de sedes y verificación de registros SST obligatorios",
          penaltyExposure: 90000,
          sanctionType: "Multa laboral grave por cada sede + responsabilidad civil/penal ante accidente",
          deadline: "2026-12-05",
          owner: "Dirección de Bienestar y SST",
          status: "cumple",
          finding: "Comités paritarios operativos en las 9 sedes regionales; inspecciones y EMO al 100%.",
          action: "Programar simulacro anual multi-riesgo para enero 2027.",
          checklist: [
            { text: "Elección paritaria vigente en las 9 sedes", done: true },
            { text: "Matriz IPERC actualizada por puesto de trabajo", done: true },
            { text: "4 capacitaciones anuales SST ejecutadas por trabajador", done: true }
          ]
        },
        {
          id: "TRA-02",
          norm: "Ley Prevención Hostigamiento · Art. 11-15",
          title: "Comité de intervención paritario y canal confidencial contra el hostigamiento laboral y sexual",
          evidence: "Protocolo vigente, actas de capacitación y plataforma de denuncia cifrada",
          weight: 15,
          risk: "Crítico",
          periodicity: "Permanente",
          verificationMethod: "Prueba de canal anónimo y revisión de plazos de investigación",
          penaltyExposure: 85000,
          sanctionType: "Multa muy grave + responsabilidad solidaria institucional",
          deadline: "2026-11-25",
          owner: "Comité de Ética y Disciplina",
          status: "cumple",
          finding: "Canal anónimo 24/7 operativo y 97% del personal capacitado en el ciclo 2026.",
          action: "Completar capacitación del 3% de personal con licencia médica al reincorporarse.",
          checklist: [
            { text: "Canal confidencial con acuse y medidas de protección <= 3 días", done: true },
            { text: "Comité paritario conformado con enfoque de género", done: true }
          ]
        },
        {
          id: "TRA-03",
          norm: "Ley de Igualdad Salarial · Art. 4-6",
          title: "Cuadro de categorías, política salarial objetiva y auditoría anual de brecha salarial",
          evidence: "Política salarial aprobada, cuadro de puestos e informe estadístico anual",
          weight: 15,
          risk: "Alto",
          periodicity: "Anual",
          verificationMethod: "Auditoría estadística de planilla por cargo, nivel y género",
          penaltyExposure: 48000,
          sanctionType: "Multa laboral por discriminación remunerativa + orden de nivelación",
          deadline: "2026-12-19",
          owner: "Dirección de Talento Humano",
          status: "parcial",
          finding: "Política salarial publicada, pero falta completar la recategorización técnica de 34 puestos operativos.",
          action: "Cerrar homologación de bandas salariales en planilla de diciembre.",
          checklist: [
            { text: "Política salarial comunicada a todo el personal", done: true },
            { text: "100% de puestos valorizados bajo criterios objetivos", done: false }
          ]
        },
        {
          id: "TRA-04",
          norm: "Código de Trabajo · Art. 18 y 25",
          title: "Alta laboral previa, registro de asistencia sin alteraciones y pago oportuno de horas extras",
          evidence: "Planilla electrónica y logs biométricos auditados",
          weight: 15,
          risk: "Alto",
          periodicity: "Mensual",
          verificationMethod: "Cruce de marcaciones biométricas vs. boletas de pago",
          penaltyExposure: 52000,
          sanctionType: "Multa por trabajo no registrado o impago de sobretiempo",
          deadline: "2026-12-14",
          owner: "Subdirección de Nóminas",
          status: "cumple",
          finding: "Cero trabajadores sin alta previsional previa; compensación de sobretiempo verificada.",
          action: "Integrar alerta temprana para jornadas acumuladas.",
          checklist: [
            { text: "Alta registrada antes del inicio de la prestación", done: true },
            { text: "Descanso semanal y vacaciones gozadas dentro del periodo", done: true }
          ]
        },
        {
          id: "TRA-05",
          norm: "Ley de Seguridad Social · Art. 22",
          title: "Declaración y pago íntegro mensual de aportes previsionales, salud y seguro de riesgo",
          evidence: "Comprobantes de pago previsional y constancias de no adeudo",
          weight: 10,
          risk: "Alto",
          periodicity: "Mensual",
          verificationMethod: "Conciliación bancaria con portal previsional",
          penaltyExposure: 60000,
          sanctionType: "Recargos moratorios + cobranza coactiva + responsabilidad penal por retención",
          deadline: "2026-12-10",
          owner: "Tesorería Institucional",
          status: "cumple",
          finding: "Pagos efectuados dentro de los primeros 5 días hábiles de cada mes sin moras.",
          action: "Sin observaciones.",
          checklist: [
            { text: "100% de retenciones depositadas en plazo legal", done: true },
            { text: "Cobertura SCTR vigente para personal de campo e inspectores", done: true }
          ]
        },
        {
          id: "TRA-06",
          norm: "Ley de Inclusión Laboral · Art. 49",
          title: "Cumplimiento de cuota mínima del 5% de contratación de personas con discapacidad",
          evidence: "Reporte anual de planilla y certificados de discapacidad acreditados",
          weight: 10,
          risk: "Medio",
          periodicity: "Semestral",
          verificationMethod: "Cálculo sobre total de planilla anualizada y ajustes razonables",
          penaltyExposure: 28000,
          sanctionType: "Multa administrativa por incumplimiento de cuota pública",
          deadline: "2026-12-22",
          owner: "Oficina de Selección y Talento",
          status: "parcial",
          finding: "Cobertura actual en 4.3% (faltan 33 plazas para alcanzar el 5% legal).",
          action: "Reservar plazas en convocatorias de Q1-2027 y habilitar teletrabajo accesible.",
          checklist: [
            { text: "Alcanzar >= 5% de la planilla total", done: false },
            { text: "Implementación de ajustes razonables en puestos asignados", done: true }
          ]
        },
        {
          id: "TRA-07",
          norm: "Reglamento SST · Art. 110",
          title: "Notificación e investigación de accidentes de trabajo e incidentes peligrosos en <= 24 h",
          evidence: "Registro único de accidentes y actas de investigación de causa raíz",
          weight: 10,
          risk: "Medio",
          periodicity: "Permanente",
          verificationMethod: "Revisión de portal de notificaciones laborales y partes médicos",
          penaltyExposure: 24000,
          sanctionType: "Multa por omisión o reporte extemporáneo de accidentes",
          deadline: "2026-12-12",
          owner: "Unidad de Seguridad Ocupacional",
          status: "cumple",
          finding: "Los 4 incidentes menores de 2026 fueron investigados y cerrados en plazo.",
          action: "Difundir lecciones aprendidas en boletín interno.",
          checklist: [
            { text: "Reporte al portal ministerial dentro de 24 horas", done: true },
            { text: "Medidas correctivas verificadas en sitio", done: true }
          ]
        },
        {
          id: "TRA-08",
          norm: "Reglamento Interno de Trabajo · Art. 3",
          title: "Difusión del Reglamento Interno de Trabajo y políticas de desconexión digital",
          evidence: "Cargos de recepción digital del 100% de colaboradores activos",
          weight: 5,
          risk: "Bajo",
          periodicity: "Anual",
          verificationMethod: "Reporte de plataforma de onboarding y firma electrónica",
          penaltyExposure: 9000,
          sanctionType: "Observación inspectiva leve",
          deadline: "2026-12-20",
          owner: "Relaciones Laborales",
          status: "cumple",
          finding: "Reglamento actualizado con cláusula de desconexión digital y firmado electrónicamente.",
          action: "Sin observaciones.",
          checklist: [
            { text: "Aprobación administrativa vigente", done: true },
            { text: "Constancia de entrega digital a cada trabajador", done: true }
          ]
        }
      ]
    },
    {
      id: "inst-compras",
      code: "INST-05",
      name: "Instituto de Contrataciones Públicas y Gobierno Digital",
      shortName: "Contrataciones y Transparencia",
      sector: "Licitaciones Públicas, Antisoborno ISO 37001, Firma Digital y Datos Abiertos",
      officer: "Dra. Lucía Navarro (Jefa de Integridad y Compliance)",
      regulator: "Contraloría General · Tribunal de Contrataciones · Autoridad de Transparencia",
      scopeSummary: "420 procesos anuales · $310M USD adjudicados/año · 1,900 proveedores registrados",
      frameworks: [
        "Ley de Compras y Contrataciones del Estado (Anti-Fraccionamiento)",
        "Sistema de Gestión Antisoborno ISO 37001 y Compliance Penal",
        "Ley de Transparencia, Datos Abiertos (OCDS) y Conflictos de Interés",
        "Reglamento de Firma Digital y Archivo Electrónico LTV"
      ],
      obligations: [
        {
          id: "COM-01",
          norm: "Ley de Contrataciones · Art. 31-33",
          title: "Trazabilidad electrónica integral de licitaciones y control automático anti-fraccionamiento",
          evidence: "Expedientes electrónicos de contratación y reporte semanal de alertas",
          weight: 20,
          risk: "Crítico",
          periodicity: "Por proceso",
          verificationMethod: "Auditoría algorítmica de órdenes menores por objeto y RUC",
          penaltyExposure: 175000,
          sanctionType: "Nulidad de contratación + responsabilidad administrativa/penal",
          deadline: "2026-12-16",
          owner: "Dirección de Licitaciones",
          status: "cumple",
          finding: "100% de procesos competitivos publicados con pliegos estándar y cero alertas de fraccionamiento.",
          action: "Mantener bloqueo automático en ERP para compras repetitivas menores.",
          checklist: [
            { text: "Publicación íntegra de bases, consultas y buena pro", done: true },
            { text: "Regla anti-fraccionamiento activa por partida presupuestal", done: true }
          ]
        },
        {
          id: "COM-02",
          norm: "ISO 37001 · Cláusula 8.2 / Ley Antisoborno",
          title: "Debida diligencia de proveedores críticos y verificación de Beneficiario Final",
          evidence: "Declaraciones juradas de integridad, cláusulas anticorrupción y cruce societario",
          weight: 20,
          risk: "Crítico",
          periodicity: "Por contrato",
          verificationMethod: "Cruce de registro de proveedores con padrón de beneficiarios finales",
          penaltyExposure: 195000,
          sanctionType: "Multa por responsabilidad administrativa de persona jurídica + resolución contractual",
          deadline: "2026-12-22",
          owner: "Oficina de Integridad",
          status: "nocumple",
          finding: "El 14% de proveedores de servicios TI no cuenta con verificación de beneficiario final actualizada.",
          action: "Exigir declaración de beneficiario final como requisito bloqueante previo a orden de pago.",
          checklist: [
            { text: "Cláusula anticorrupción y resolución por soborno en el 100% de contratos", done: true },
            { text: "Validación de beneficiario final en proveedores críticos TI", done: false },
            { text: "Cruce de inhabilitados y sancionados previo a adjudicación", done: true }
          ]
        },
        {
          id: "COM-03",
          norm: "Ley de Declaración de Intereses · Art. 5",
          title: "Presentación anual de Declaración Jurada de Intereses de comités evaluadores y directivos",
          evidence: "Portal de Integridad y cruce automático de parentesco hasta cuarto grado",
          weight: 15,
          risk: "Alto",
          periodicity: "Anual / Por designación",
          verificationMethod: "Cotejo automático contra registro civil y padrón de postores",
          penaltyExposure: 70000,
          sanctionType: "Destitución + nulidad de evaluación por conflicto de interés",
          deadline: "2026-12-09",
          owner: "Secretaría de Integridad Pública",
          status: "cumple",
          finding: "Todos los miembros titulares y suplentes de comités evaluadores tienen declaración vigente.",
          action: "Activar alerta previa a designación de nuevos comités 2027.",
          checklist: [
            { text: "100% de comités con declaración presentada antes de actuar", done: true },
            { text: "Cero incompatibilidades detectadas con postores adjudicados", done: true }
          ]
        },
        {
          id: "COM-04",
          norm: "Ley de Contrataciones · Art. 68",
          title: "Custodia, autenticidad y renovación oportuna de garantías de fiel cumplimiento y adelantos",
          evidence: "Registro de cartas fianza verificadas directamente con entidad emisora",
          weight: 15,
          risk: "Alto",
          periodicity: "Mensual",
          verificationMethod: "Confirmación directa con bancos emisores y tablero de vencimientos",
          penaltyExposure: 60000,
          sanctionType: "Desprotección patrimonial del Estado + responsabilidad del tesorero",
          deadline: "2026-12-19",
          owner: "Unidad de Tesorería y Garantías",
          status: "parcial",
          finding: "3 cartas fianza de obras menores vencen en 12 días y aún no ingresan renovaciones.",
          action: "Notificar requerimiento formal de renovación o ejecución inmediata antes del vencimiento.",
          checklist: [
            { text: "Validación directa de autenticidad con banco emisor", done: true },
            { text: "Renovación gestionada con 15 días de anticipación", done: false }
          ]
        },
        {
          id: "COM-05",
          norm: "Ley de Transparencia · Art. 11",
          title: "Atención de solicitudes de acceso a la información pública (SAIP) en <= 10 días hábiles",
          evidence: "Registro SAIP y estadísticas mensuales de cumplimiento de plazos",
          weight: 10,
          risk: "Medio",
          periodicity: "Mensual",
          verificationMethod: "Auditoría de bitácora electrónica SAIP",
          penaltyExposure: 22000,
          sanctionType: "Sanción disciplinaria + multa por denegatoria ficta",
          deadline: "2026-12-11",
          owner: "Responsable de Acceso a la Información",
          status: "parcial",
          finding: "Tiempo promedio en 7.4 días, pero 3 solicitudes complejas superaron el plazo sin prórroga notificada.",
          action: "Configurar recordatorio automático al día 6 hábil para emitir prórroga fundada.",
          checklist: [
            { text: "Respuesta o prórroga motivada antes del día 10 hábil", done: false },
            { text: "Entrega en formato digital reutilizable", done: true }
          ]
        },
        {
          id: "COM-06",
          norm: "Reglamento de Firma Digital · Art. 9",
          title: "Preservación de expedientes administrativos con firma digital y sellado de tiempo LTV",
          evidence: "Repositorio documental con validación criptográfica de largo plazo (LTV)",
          weight: 10,
          risk: "Medio",
          periodicity: "Trimestral",
          verificationMethod: "Validación criptográfica de certificados y sellos de tiempo",
          penaltyExposure: 18000,
          sanctionType: "Pérdida de valor probatorio de expediente electrónico",
          deadline: "2026-12-30",
          owner: "Dirección de Gobierno Digital",
          status: "cumple",
          finding: "Sellado de tiempo activo en el 100% de resoluciones y contratos electrónicos.",
          action: "Ejecutar prueba de verificación de archivo a largo plazo en Q1-2027.",
          checklist: [
            { text: "Certificados raíz acreditados y sellado TSA activo", done: true },
            { text: "Copias de preservación redundantes", done: true }
          ]
        },
        {
          id: "COM-07",
          norm: "Estándar de Datos Abiertos · OCDS",
          title: "Publicación abierta de contratos, adendas y penalidades en estándar OCDS",
          evidence: "Endpoint JSON/CSV abierto actualizado semanalmente",
          weight: 5,
          risk: "Medio",
          periodicity: "Semanal",
          verificationMethod: "Validación de esquema Open Contracting Data Standard",
          penaltyExposure: 10000,
          sanctionType: "Observación de Gobierno Abierto",
          deadline: "2026-12-14",
          owner: "Portal de Datos Abiertos",
          status: "cumple",
          finding: "Publicación automatizada cada domingo con esquema OCDS válido.",
          action: "Sin observaciones.",
          checklist: [
            { text: "Validación de esquema OCDS sin errores", done: true }
          ]
        },
        {
          id: "COM-08",
          norm: "Política Nacional de Integridad · Art. 16",
          title: "Canal de denuncias de corrupción con reserva de identidad y medidas de protección al denunciante",
          evidence: "Estadísticas de gestión del canal cifrado y auditoría de anonimato",
          weight: 5,
          risk: "Bajo",
          periodicity: "Trimestral",
          verificationMethod: "Prueba técnica de no trazabilidad de IP y flujo de atención",
          penaltyExposure: 15000,
          sanctionType: "Observación del órgano rector de integridad",
          deadline: "2026-12-18",
          owner: "Oficina de Integridad",
          status: "cumple",
          finding: "Canal anónimo sin registros de IP y 100% de denuncias derivadas en <= 48 h.",
          action: "Campaña trimestral de difusión a proveedores y servidores.",
          checklist: [
            { text: "Cero recolección de metadatos identificatorios", done: true }
          ]
        }
      ]
    }
  ]
};

window.SICL_BUSINESS_CASE = {
  purpose: {
    summary:
      "SICL (Sistema de Evaluación de Cumplimiento Legal Multi-Institucional) convierte marcos legales complejos de 5 instituciones públicas o reguladas en un tablero único, cuantitativo y auditable. Mide el cumplimiento real según peso normativo y criticidad, vincula cada artículo legal con su evidencia documental, calcula la exposición económica por multas/sanciones y gestiona planes correctivos con responsables y fechas límite.",
    pillars: [
      {
        title: "1. Control Normativo Ponderado (40 Obligaciones / 5 Regímenes)",
        desc: "Evita el 'falso cumplimiento': no vale lo mismo olvidar un boletín interno (5%) que adjudicar medicamentos sin registro sanitario o omitir una Consulta Previa (15–20%, Riesgo Crítico)."
      },
      {
        title: "2. Cuantificación de Exposición Sancionatoria (USD)",
        desc: "Traduce cada brecha legal ('No Cumple' o 'Cumple Parcial') en dinero en riesgo (multas UIF, sanciones ambientales, nulidades contractuales), priorizando dónde actuar primero."
      },
      {
        title: "3. Trazabilidad Probatoria ante Contraloría y Reguladores",
        desc: "Centraliza artículo legal, método de verificación, lista de chequeo, evidencia exigida, hallazgo de auditoría y plan de acción firmado por área responsable."
      },
      {
        title: "4. Gobierno Comparativo y Actas Ejecutivas Instantáneas",
        desc: "Consolida en tiempo real el índice de Salud, Finanzas, Ambiente, Trabajo y Contrataciones en un informe imprimible listo para Comité de Auditoría o Alta Dirección."
      }
    ]
  },
  beneficiaries: {
    direct: [
      {
        role: "Oficiales de Cumplimiento y Direcciones Jurídicas (5 Entidades)",
        impact: "Reemplazan decenas de hojas Excel desconectadas por matrices estandarizadas con cálculo automático ponderado, reduciendo 65% el tiempo de consolidación trimestral."
      },
      {
        role: "Órganos de Control Interno, Contraloría y Auditores",
        impact: "Acceden en segundos a evidencias, criterios verificables, hallazgos abiertos y exposición financiera sin esperar envíos manuales por correo."
      },
      {
        role: "Alta Dirección, Ministros, Directorios y Gerencias Generales",
        impact: "Visualizan en un solo panel qué entidad concentra riesgo crítico (ej. Ambiente o Contrataciones) para reasignar presupuesto y evitar paralizaciones o multas."
      },
      {
        role: "Jefaturas Operativas (TI, Abastecimiento, SST, RR.HH., Tesorería)",
        impact: "Reciben obligaciones concretas con su checklist de verificación, evidencia exacta y fecha límite, eliminando ambigüedades entre áreas técnicas y legales."
      }
    ],
    indirect: [
      {
        role: "Entes Fiscalizadores Externos (UIF, Salud, Ambiente, Trabajo)",
        impact: "Reciben reportes homologados, auditables y con trazabilidad documental uniforme entre sectores."
      },
      {
        role: "Ciudadanía, Pacientes, Trabajadores, Comunidades y Proveedores",
        impact: "Reciben servicios más seguros: medicamentos con registro vigente, datos clínicos cifrados, consultas previas legítimas, ambientes laborales sin acoso y licitaciones íntegras."
      }
    ],
    perInstitution: [
      { code: "INST-01", name: "Salud Pública", beneficiary: "Pacientes, personal médico y red de 18 hospitales", impact: "Evita desabastecimientos, protege historias clínicas y asegura disposición biosegura." },
      { code: "INST-02", name: "Superintendencia Financiera", beneficiary: "320,000 ahorristas y banca corresponsal", impact: "Previene sanciones UIF, fraudes cibernéticos y protege transparencia de tasas." },
      { code: "INST-03", name: "Autoridad Ambiental", beneficiary: "Comunidades locales y 14 cuencas hídricas", impact: "Garantiza consulta previa legítima, caudal ecológico y obras con EIA aprobado." },
      { code: "INST-04", name: "Trabajo y SST", beneficiary: "4,800 trabajadores y comités paritarios", impact: "Reduce accidentes laborales, brechas salariales e incumplimientos previsionales." },
      { code: "INST-05", name: "Contrataciones y Transparencia", beneficiary: "1,900 proveedores y contribuyentes", impact: "Bloquea fraccionamientos, conflictos de interés y proveedores opacos (ISO 37001)." }
    ]
  },
  optimalBeneficiary: {
    profile: "Ente Coordinador Multi-Institucional, Contraloría General / Sectorial o Holding Público-Regulado con 5 a 15 entidades bajo supervisión directa",
    examples: "Ejemplos concretos: (1) Secretaría de Coordinación / Presidencia de Consejo de Ministros que supervisa Salud, Finanzas, Ambiente, Trabajo y Compras; (2) Órgano Superior de Control / Contraloría; (3) Corporación Estatal o Grupo Empresarial Multi-Sectorial sometido a múltiples reguladores.",
    whyOptimal: [
      "Concentra el máximo Retorno sobre la Inversión (ROI): supervisar 5 regímenes legales distintos manualmente cuesta entre $18,000 y $35,000 USD/año en horas de consultoría y consolidación.",
      "Prevenir una sola contingencia crítica (una multa UIF de $180K–$250K, una nulidad EIA de $160K o una compra sanitaria observada de $120K) paga el sistema entre 15 y 30 veces.",
      "Crea un estándar único de evaluación: permite comparar manzanas con manzanas entre entidades médicas, financieras, ambientales, laborales y de compras."
    ],
    roiEstimate: "Payback estimado menor a 2 meses · Ahorro operativo de 200 a 300 horas-hombre por ciclo trimestral + reducción directa de exposición sancionatoria."
  },
  implementationCosts: [
    {
      item: "1. Levantamiento y Parametrización Normativa (5 Instituciones)",
      deliverable: "Matriz de 40+ obligaciones legales, pesos ponderados, checklists y multas referenciales por entidad",
      effort: "60 horas (Consultor Legal + Analista GRC)",
      cost: 2400
    },
    {
      item: "2. Ingeniería, Base de Datos, Roles y Seguridad (RBAC / HTTPS)",
      deliverable: "Backend multi-entidad, control de acceso por institución, bitácora de auditoría y respaldos cifrados",
      effort: "55 horas (Ingeniero Full-Stack / DevSecOps)",
      cost: 2200
    },
    {
      item: "3. Módulo de Evidencias, Reportes PDF/JSON y Migración Inicial",
      deliverable: "Carga de ciclo base 2026-Q4, repositorio de evidencias y acta consolidada imprimible",
      effort: "30 horas (QA + Implementador)",
      cost: 1100
    },
    {
      item: "4. Capacitación, Manuales y Marcha Blanca (5 Equipos)",
      deliverable: "5 talleres prácticos (1 por institución), guía operativa y acompañamiento del primer cierre mensual",
      effort: "24 horas (Especialista Funcional)",
      cost: 900
    }
  ],
  operationalScenarios: [
    {
      id: "local",
      name: "Escenario A · Puesta en Funcionamiento Local / Intranet (On-Premise)",
      startupCost: 3400,
      monthlyCost: 250,
      annualCost: 6400,
      breakdown: "Implementación reducida aprovechando servidor interno ($3,400 único) + soporte técnico y ajustes menores ($250/mes). Infraestructura cloud: $0.",
      idealFor: "Piloto rápido, red cerrada institucional o entidad con datacenter propio."
    },
    {
      id: "cloud",
      name: "Escenario B · Puesta en Funcionamiento Cloud Institucional (Recomendado)",
      startupCost: 6600,
      monthlyCost: 520,
      annualCost: 12840,
      breakdown: "Implementación completa llave en mano ($6,600 único) + servidor cloud seguro, DB administrada y backups cifrados ($170/mes) + soporte y actualización normativa trimestral ($350/mes).",
      idealFor: "Operación productiva inmediata de las 5 instituciones desde cualquier sede con SLA."
    },
    {
      id: "enterprise",
      name: "Escenario C · Puesta en Funcionamiento Corporativo / Gobierno con SSO e Integraciones",
      startupCost: 11800,
      monthlyCost: 980,
      annualCost: 23560,
      breakdown: "Implementación + SSO (Active Directory) + API ERP/Gestión Documental + firma electrónica ($11,800 único) + alta disponibilidad ($330/mes) + mesa dedicada y asesoría legal mensual ($650/mes).",
      idealFor: "Organismos con alta exigencia de auditoría externa, firma digital y 10–15 entidades."
    }
  ],
  pricingTiers: [
    {
      id: "starter",
      name: "Licencia Base / Piloto Intranet",
      badge: "Entrega Rápida (2–3 semanas)",
      setupPrice: 3900,
      monthlyPrice: 290,
      annualRenewal: 3480,
      marginNote: "Precio sugerido llave en mano para piloto de 5 entidades",
      recommended: false,
      features: [
        "Instalación en servidor local/intranet del cliente",
        "Configuración de las 5 instituciones (hasta 40 obligaciones base)",
        "Tablero ejecutivo, hallazgos, exportación JSON e informe PDF",
        "Capacitación inicial (2 sesiones) + soporte básico $290 USD/mes"
      ]
    },
    {
      id: "pro",
      name: "Plan Profesional Multi-Institucional",
      badge: "Precio Recomendado",
      setupPrice: 7900,
      monthlyPrice: 590,
      annualRenewal: 6400,
      marginNote: "Margen saludable (~20-25% sobre costo real) · Máxima relación valor/riesgo evitado",
      recommended: true,
      features: [
        "Implementación completa en nube dedicada segura + SSL + backups diarios",
        "Levantamiento normativo específico por cada una de las 5 instituciones",
        "Control de roles por institución, bitácora de cambios y repositorio documental",
        "Soporte SLA + actualización normativa trimestral ($590 USD/mes o $6,400 USD/año)"
      ]
    },
    {
      id: "enterprise",
      name: "Plan Corporativo / Licencia Perpetua + Integración",
      badge: "Llave en Mano + Código / API",
      setupPrice: 14500,
      monthlyPrice: 950,
      annualRenewal: 10200,
      marginNote: "Recomendado si el cliente exige código fuente, SSO o integración ERP",
      recommended: false,
      features: [
        "Integración SSO (Microsoft Entra / Active Directory) y conectores ERP/Documentales",
        "Flujo de firma electrónica de actas y escalamiento automático de alertas",
        "Escalable hasta 15 instituciones o direcciones autónomas sin costo por licencia extra",
        "Mesa de ayuda prioritaria + actualización legal mensual ($950 USD/mes)"
      ]
    }
  ]
};
