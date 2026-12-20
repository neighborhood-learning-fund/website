import type { Guide, GuideSet } from "./types";

const familyBasics = [
  "Estudiantes de kínder a 12.º grado que viven en la ciudad de Nueva York.",
  "Ingresos del hogar por debajo del límite federal para su condado y tamaño de familia: tres veces el ingreso medio de la zona. Muchas familias califican.",
  "Los estudiantes de escuelas públicas y chárter tienen prioridad. Los de otras escuelas también pueden solicitar.",
  "Las familias nunca tienen que donar, y solicitar es gratis.",
];

const boroughNames: Record<string, string> = {
  Manhattan: "Manhattan", Brooklyn: "Brooklyn", Queens: "Queens", Bronx: "el Bronx", "Staten Island": "Staten Island",
};

function boroughGuide(slug: string, borough: Guide["borough"] & string, intro: string, places: string[], local: string[]): Guide {
  const b = boroughNames[borough];
  return {
    slug,
    audience: "family",
    borough,
    title: `Tutoría gratis en ${b} para estudiantes de escuelas públicas (2027)`,
    description: `Estudiantes de K–12 en ${b} pueden recibir becas de tutoría de hasta $1,700 al año, pagadas directamente al tutor. Quién califica y cómo solicitar.`,
    h1: `Tutoría gratis para estudiantes de escuelas públicas en ${b}`,
    intro,
    sections: [
      {
        h: "Qué cubre la beca",
        p: ["Neighborhood Learning Fund paga directamente a proveedores de tutoría aprobados, hasta $1,700 por estudiante por año escolar. Cubre ayuda en lectura y matemáticas, tareas, preparación para exámenes, escritura, ciencias y apoyo para necesidades especiales. Su familia nunca paga por adelantado las sesiones cubiertas."],
      },
      { h: `Quién puede solicitar en ${b}`, ul: familyBasics },
      { h: `Vecindarios que atendemos en ${b}`, p: [places.join(", ") + "."] },
      { h: `Tutoría en ${b}: lo que debe saber`, ul: local },
      {
        h: "Cómo obtener una beca",
        ol: [
          "Inscríbase en la lista de interés en nuestra [página para familias](/families). Toma dos minutos (el formulario está en inglés; indique \"Spanish\" como idioma preferido).",
          "En la primavera de 2027, solicite y elija un [proveedor de tutoría aprobado](/tutors) cerca de usted.",
          "Le enviamos un enlace seguro para confirmar sus ingresos.",
          "Las primeras becas se otorgan en agosto de 2027 y la tutoría empieza en septiembre.",
        ],
      },
    ],
    faqs: [
      { q: "¿La tutoría tiene que ser en persona?", a: "Sí, por ahora. Las reglas federales cubren tutoría fuera del hogar: en un centro de tutoría, escuela, biblioteca o espacio comunitario. Si el IRS confirma que la tutoría en línea califica, la agregaremos." },
      { q: "¿La beca cuenta como ingreso?", a: "Según la ley federal, una beca que califica generalmente no cuenta como ingreso para su familia." },
    ],
  };
}

const guides: Guide[] = [
  {
    slug: "federal-scholarship-tax-credit",
    audience: "donor",
    title: "Crédito fiscal federal para becas: $1,700 explicado (2027)",
    description: "Done hasta $1,700 y recupérelo todo en sus impuestos federales. Cómo funciona en Nueva York el nuevo crédito de la Sección 25F.",
    h1: "El crédito fiscal federal para becas, explicado",
    intro: "A partir del 1 de enero de 2027, usted puede donar hasta $1,700 a una organización de becas aprobada y restar la misma cantidad de su impuesto federal sobre la renta. Nueva York decidió participar, así que el dinero puede financiar becas para estudiantes de Nueva York.",
    sections: [
      {
        h: "En resumen",
        ul: [
          "Crédito: hasta $1,700 por persona al año, o $3,400 para un matrimonio si cada uno dona.",
          "Dólar por dólar: una donación de $1,700 reduce su impuesto federal en $1,700, si usted debe al menos esa cantidad.",
          "Aplica a donaciones hechas desde el 1 de enero de 2027, que se reclaman en la declaración de 2027 en 2028.",
          "Las donaciones van a una organización otorgante de becas (SGO) que esté en la lista aprobada de un estado participante.",
        ],
      },
      {
        h: "Un crédito, varios nombres",
        p: ["Lo verá como Federal Scholarship Tax Credit (nombre del IRS), Education Freedom Tax Credit (nombre del Tesoro), Sección 25F del Código de Rentas Internas, o por la ley que lo creó, la Educational Choice for Children Act. Todos son el mismo crédito."],
      },
      {
        h: "Cómo funciona",
        ol: [
          "Usted dona en efectivo a una SGO aprobada, hasta $1,700.",
          "La SGO le envía un acuse de recibo con un número de donante.",
          "Usted reclama el crédito en el formulario 8525 del IRS al declarar. Vea [cómo reclamarlo](/es/guides/how-to-claim-scholarship-tax-credit).",
          "La SGO usa al menos el 90% de lo que recauda en becas para estudiantes elegibles de K–12.",
        ],
      },
      {
        h: "Quién puede reclamarlo",
        p: ["Cualquier persona que deba impuesto federal sobre la renta. No necesita detallar deducciones. El crédito no es reembolsable: puede bajar su impuesto a cero, pero no se paga como reembolso, y la parte no usada se puede aplicar hasta cinco años después. Las empresas no pueden reclamarlo, pero los empleadores pueden ayudar a sus empleados a donar por [nómina](/es/guides/payroll-giving-scholarship-tax-credit)."],
      },
      {
        h: "Qué pagan las becas",
        p: ["Depende de la SGO: matrícula de escuelas privadas, tutoría, servicios para necesidades especiales, programas académicos después de clases y más. Neighborhood Learning Fund financia solo tutoría, para estudiantes de la ciudad de Nueva York, con prioridad para las escuelas públicas."],
      },
    ],
    faqs: [
      { q: "¿Esto le quita dinero a las escuelas públicas?", a: "No se usa dinero escolar del estado ni de la ciudad. Las becas se financian con donaciones privadas, y el impuesto federal del donante baja en la misma cantidad." },
      { q: "¿También puedo tomar una deducción por caridad?", a: "Generalmente no por la parte que toma como crédito. Vea [crédito vs. deducción](/es/guides/tax-credit-vs-charitable-deduction)." },
      { q: "¿Tengo que vivir en Nueva York?", a: "No. Puede donar a una SGO de la lista de cualquier estado participante. Vea [donar desde otro estado](/es/guides/give-from-another-state)." },
    ],
  },
  {
    slug: "how-to-claim-scholarship-tax-credit",
    audience: "donor",
    title: "Cómo reclamar el crédito fiscal de $1,700 para becas, paso a paso",
    description: "Done antes del 31 de diciembre de 2027, reciba su número de donante antes del 31 de enero y reclame el crédito con el formulario 8525.",
    h1: "Cómo reclamar el crédito fiscal para becas, paso a paso",
    intro: "Para reclamar el crédito necesita tres cosas: una donación en efectivo a una organización de becas aprobada, el acuse de recibo con su número de donante, y el formulario 8525 al declarar.",
    sections: [
      {
        h: "Las fechas",
        ul: [
          "Del 1 de enero al 31 de diciembre de 2027: haga su donación. Solo cuentan las donaciones hechas en 2027 para la declaración de 2027.",
          "Antes del 31 de enero de 2028: la SGO le envía el acuse de recibo y su número de donante.",
          "Temporada de impuestos 2028: presente su declaración de 2027 con el formulario 8525, Federal Scholarship Tax Credit.",
        ],
      },
      {
        h: "Paso a paso",
        ol: [
          "Verifique que la organización esté en la lista de SGO de un estado participante. El IRS publica la lista.",
          "Done hasta $1,700 en efectivo: transferencia bancaria, tarjeta o cheque. Cada miembro de un matrimonio puede donar $1,700.",
          "Guarde el acuse de recibo. Muestra la cantidad, la fecha, el nombre de la SGO y su número de donante.",
          "En el formulario 8525, anote la SGO y su número de donante. Los programas de impuestos se lo piden.",
          "Si el crédito es mayor que el impuesto que debe, el resto se puede usar hasta cinco años después.",
        ],
      },
      {
        h: "Cuánto donar",
        p: ["Lo máximo que puede reclamar es $1,700 por persona, y solo hasta el impuesto federal que debe. Si espera deber menos, done menos: puede donar cualquier cantidad hasta $1,700."],
      },
      {
        h: "Errores comunes",
        ul: [
          "Donar a un grupo que no está en la lista de SGO de un estado. Esa donación no califica.",
          "Esperar un reembolso. El crédito solo reduce el impuesto que usted debe.",
          "Donar a través de un fondo asesorado por donantes o de una empresa. El crédito es para la donación en efectivo de una persona.",
        ],
      },
    ],
    faqs: [
      { q: "¿Cuándo recibiré mi número de donante?", a: "Neighborhood Learning Fund envía a cada donante de 2027 un acuse de recibo con su número antes del 31 de enero de 2028." },
      { q: "¿Puedo donar en enero de 2028 y reclamarlo en mi declaración de 2027?", a: "No. Las donaciones cuentan en el año en que se hacen." },
    ],
  },
  {
    slug: "form-8525",
    audience: "donor",
    title: "Formulario 8525 del IRS explicado: crédito fiscal para becas",
    description: "Qué es el formulario 8525, qué necesita para llenarlo (su SGO y número de donante) y cómo encaja en su declaración federal de 2027.",
    h1: "El formulario 8525 del IRS, explicado",
    intro: "El formulario 8525, Federal Scholarship Tax Credit, es el formulario del IRS para reclamar el crédito por donaciones a organizaciones otorgantes de becas. Se presenta con su declaración federal.",
    sections: [
      {
        h: "Lo que necesita",
        ul: [
          "El acuse de recibo de cada SGO a la que donó.",
          "El nombre de la SGO y su número de donante, que aparecen en ese acuse.",
          "La cantidad y la fecha de cada donación.",
        ],
      },
      {
        h: "Cómo encaja en su declaración",
        p: ["El crédito del formulario 8525 pasa a su formulario 1040 y reduce su impuesto federal dólar por dólar, hasta $1,700 por persona. Los matrimonios que declaran juntos pueden reclamar hasta $1,700 cada uno. La mayoría de los programas de impuestos llenan el formulario cuando usted ingresa la SGO y el número de donante."],
      },
      {
        h: "Si donó a más de una SGO",
        p: ["Su crédito total sigue limitado a $1,700 por persona. Anote cada SGO y número de donante según lo pida el formulario."],
      },
    ],
    faqs: [
      { q: "¿Dónde encuentro mi número de donante?", a: "En el acuse de recibo que la SGO envía después de su donación. Neighborhood Learning Fund lo envía antes del 31 de enero del año siguiente." },
    ],
  },
  {
    slug: "tax-credit-vs-charitable-deduction",
    audience: "donor",
    title: "Crédito fiscal vs. deducción por caridad: por qué $1,700 puede costar $0",
    description: "Una deducción le ahorra solo una parte de la donación. El crédito fiscal para becas le devuelve cada dólar, hasta $1,700. Ejemplos lado a lado.",
    h1: "Crédito fiscal vs. deducción por caridad",
    intro: "La mayoría de las donaciones son deducciones: reducen su ingreso sujeto a impuestos y le ahorran solo una parte. El crédito fiscal para becas es diferente: se resta directamente de su impuesto, dólar por dólar.",
    sections: [
      {
        h: "Lado a lado, para una donación de $1,700",
        ul: [
          "Como deducción en la tasa del 24%: ahorra unos $408, así que la donación le cuesta unos $1,292. Y solo si detalla deducciones.",
          "Como crédito fiscal para becas: ahorra $1,700, así que la donación le cuesta $0, si debe al menos $1,700 de impuesto federal. No necesita detallar.",
        ],
      },
      {
        h: "Sin contar dos veces",
        p: ["Por lo general no puede tomar una deducción por caridad por la parte de la donación que reclama como crédito. Si dona más de $1,700, la parte por encima del crédito puede ser deducible como cualquier otra donación. Consulte a su preparador de impuestos."],
      },
      {
        h: "Quién se beneficia más",
        p: ["Quienes toman la deducción estándar, que son la mayoría. Una donación normal no les da ningún beneficio fiscal. Este crédito les devuelve la cantidad completa."],
      },
    ],
  },
  {
    slug: "give-from-another-state",
    audience: "donor",
    title: "¿Vive fuera de Nueva York? Igual puede reclamar el crédito de $1,700",
    description: "El crédito fiscal federal para becas no es solo para neoyorquinos. Cualquier contribuyente de EE. UU. puede donar a una SGO de Nueva York.",
    h1: "Donar desde fuera de Nueva York",
    intro: "No necesita vivir en Nueva York para financiar tutoría para niños de la ciudad y reclamar el crédito fiscal federal para becas.",
    sections: [
      {
        h: "La regla",
        p: ["El crédito es federal. Cualquier contribuyente puede donar a una SGO que esté en la lista de cualquier estado participante. Los estudiantes que reciben las becas deben vivir en el estado de la SGO, pero los donantes pueden vivir en cualquier parte del país."],
      },
      {
        h: "Si su estado no participa",
        p: ["Algunos estados no han decidido participar. Sus residentes igual pueden reclamar el crédito donando a una SGO de un estado que sí participa, como Nueva York. Si no, esos $1,700 simplemente van al gobierno federal."],
      },
      {
        h: "Para quién es esto",
        ul: [
          "Personas de Nueva Jersey y Connecticut que trabajan en la ciudad.",
          "Graduados de escuelas públicas de la ciudad que ahora viven en otro lugar.",
          "Familiares de niños de la ciudad, en cualquier parte del país.",
        ],
      },
    ],
  },
  {
    slug: "choosing-a-scholarship-granting-organization-new-york",
    audience: "donor",
    title: "Cómo elegir una organización otorgante de becas (SGO) en Nueva York",
    description: "Muchas SGO de Nueva York competirán por sus $1,700. Seis preguntas: a quién sirven, qué financian y cuánto llega a los estudiantes.",
    h1: "Cómo elegir una organización otorgante de becas en Nueva York",
    intro: "Toda SGO aprobada le da el mismo crédito de $1,700. Lo que cambia es adónde va su dinero. Estas seis preguntas le ayudan a decidir.",
    sections: [
      {
        h: "Seis preguntas",
        ol: [
          "¿Está en la lista aprobada de Nueva York y en la lista de SGO del IRS? Si no, su donación no califica.",
          "¿Qué pagan sus becas: matrícula privada, tutoría, servicios de necesidades especiales o una mezcla?",
          "¿A qué estudiantes sirve: escuelas públicas, chárter, privadas o religiosas? ¿En qué parte del estado?",
          "¿Cuánto llega a los estudiantes? La ley exige que al menos el 90% de los ingresos vaya a becas.",
          "¿Cómo se deciden las becas? Busque criterios objetivos y publicados. Los donantes no pueden elegir estudiantes.",
          "¿Presenta informes públicos? Busque el formulario 990 del IRS y, en Nueva York, el CHAR500 del Fiscal General.",
        ],
      },
      {
        h: "Dónde encaja Neighborhood Learning Fund",
        p: ["Financiamos solo tutoría, solo para estudiantes de la ciudad de Nueva York, con prioridad para las escuelas públicas. Nuestra beca más grande es igual al crédito de $1,700, así que una donación completa financia ~1 año de tutoría para un estudiante. [Cómo funcionamos](/about)."],
      },
    ],
  },
  {
    slug: "payroll-giving-scholarship-tax-credit",
    audience: "donor",
    title: "Donaciones por nómina para el crédito fiscal federal para becas",
    description: "Los empleadores pueden ofrecer deducciones de nómina después de impuestos de hasta $1,700 al año a cualquier SGO. Cómo funciona.",
    h1: "Donaciones por nómina para el crédito fiscal para becas",
    intro: "Las guías del Tesoro para empleadores permiten que los empleadores ayuden a sus empleados a donar a organizaciones de becas mediante deducciones de nómina después de impuestos, a partir del 1 de enero de 2027.",
    sections: [
      {
        h: "Para empleados",
        ul: [
          "Elija una SGO y una cantidad de hasta $1,700 al año, de una vez o repartida en sus cheques de pago.",
          "Usted mismo reclama el crédito en el formulario 8525, con el número de donante que envía la SGO.",
          "Puede ajustar la retención de su formulario W-4 para tomar en cuenta el crédito.",
        ],
      },
      {
        h: "Para empleadores y recursos humanos",
        ul: [
          "Facilitar donaciones por nómina es voluntario. Configure una deducción después de impuestos y un calendario de envío con su proveedor de nómina.",
          "Obtenga la autorización de cada empleado y limite a cada uno a $1,700 al año.",
          "Las donaciones de contrapartida del empleador están permitidas, pero no aumentan el crédito del empleado.",
        ],
      },
      {
        h: "Agregar a Neighborhood Learning Fund",
        p: ["Escríbanos y le enviaremos instrucciones y una hoja explicativa para su equipo: hello@neighborhoodlearningfund.org."],
      },
    ],
  },
  {
    slug: "free-tutoring-nyc",
    audience: "family",
    title: "Tutoría gratis para estudiantes de escuelas públicas de NYC: becas 2027",
    description: "Estudiantes de K–12 de NYC pueden recibir becas de tutoría de hasta $1,700 al año, pagadas directamente al tutor. Quién califica y cómo solicitar.",
    h1: "Tutoría gratis para estudiantes de escuelas públicas de NYC",
    intro: "Neighborhood Learning Fund paga tutoría para niños de la ciudad de Nueva York, hasta $1,700 por estudiante al año. Pagamos directamente al tutor, así que su familia nunca paga por adelantado.",
    sections: [
      { h: "Quién puede solicitar", ul: familyBasics },
      {
        h: "Qué paga",
        p: ["Ayuda en lectura y matemáticas, tareas, escritura, ciencias, preparación para exámenes y apoyo para necesidades especiales, de proveedores de tutoría aprobados. Las sesiones son en un centro de tutoría, escuela, biblioteca o espacio comunitario."],
      },
      {
        h: "Cuándo",
        ol: [
          "Ahora: inscríbase en la lista de interés en nuestra [página para familias](/families).",
          "Primavera de 2027: solicite y elija un [proveedor aprobado](/tutors).",
          "Agosto de 2027: se otorgan las primeras becas. La tutoría empieza en septiembre.",
          "Durante el año escolar: se financian más estudiantes de la lista de espera a medida que llegan donaciones.",
        ],
      },
      {
        h: "Cómo se deciden las becas",
        p: ["La ley federal da prioridad a quienes recibieron beca el año anterior y a sus hermanos. Después: estudiantes de escuelas públicas primero, luego los hogares con menores ingresos comparados con el límite. Los empates exactos se deciden por sorteo. Las donaciones nunca influyen en quién recibe una beca."],
      },
      {
        h: "Por condado",
        ul: [
          "[Manhattan](/es/guides/free-tutoring-manhattan)",
          "[Brooklyn](/es/guides/free-tutoring-brooklyn)",
          "[Queens](/es/guides/free-tutoring-queens)",
          "[El Bronx](/es/guides/free-tutoring-bronx)",
          "[Staten Island](/es/guides/free-tutoring-staten-island)",
        ],
      },
    ],
    faqs: [
      { q: "¿Tengo que donar para recibir una beca?", a: "No. Las familias nunca pagan ni donan nada." },
      { q: "¿Pueden solicitar estudiantes de escuelas privadas?", a: "Sí. Los estudiantes de escuelas públicas y chárter tienen prioridad, pero otros estudiantes pueden solicitar." },
    ],
  },
  boroughGuide(
    "free-tutoring-manhattan", "Manhattan",
    "Las familias de Manhattan pueden recibir becas de tutoría de hasta $1,700 al año, de kínder a 12.º grado, pagadas directamente a un tutor aprobado cerca de su casa o escuela.",
    ["Lower East Side", "Chinatown", "East Village", "Chelsea", "Midtown", "Upper East Side", "Upper West Side", "Harlem", "East Harlem", "Washington Heights", "Inwood"],
    [
      "Manhattan tiene la mayor cantidad de centros de tutoría de la ciudad, así que a menudo encontrará uno cerca de la escuela o de su casa.",
      "Pregunte a la coordinadora de padres si el programa después de clases de su escuela es un proveedor aprobado.",
      "Podemos ayudarle en español. Indíquelo en el formulario.",
    ],
  ),
  boroughGuide(
    "free-tutoring-brooklyn", "Brooklyn",
    "Las familias de Brooklyn pueden recibir becas de tutoría de hasta $1,700 al año, de kínder a 12.º grado, pagadas directamente a un tutor aprobado en el condado.",
    ["Bedford-Stuyvesant", "Bushwick", "Brownsville", "East New York", "Crown Heights", "Flatbush", "Canarsie", "Sunset Park", "Bay Ridge", "Bensonhurst", "Coney Island", "Williamsburg", "Park Slope", "Fort Greene"],
    [
      "Brooklyn es el condado con más estudiantes, y las familias de Brownsville, East New York y Bushwick son una prioridad en nuestro alcance.",
      "Muchas organizaciones comunitarias tienen programas académicos después de clases que pueden convertirse en proveedores aprobados.",
      "Ofrecemos ayuda en español para familias de Sunset Park, Bushwick y otros vecindarios.",
    ],
  ),
  boroughGuide(
    "free-tutoring-queens", "Queens",
    "Las familias de Queens pueden recibir becas de tutoría de hasta $1,700 al año, de kínder a 12.º grado, pagadas directamente a un tutor aprobado en el condado.",
    ["Flushing", "Jackson Heights", "Corona", "Elmhurst", "Astoria", "Long Island City", "Jamaica", "Queens Village", "Bayside", "Ozone Park", "Far Rockaway", "Ridgewood"],
    [
      "Queens tiene muchos centros familiares de tutoría. Si el suyo no está en la lista, pídale que solicite ser proveedor aprobado.",
      "Ofrecemos ayuda en español, muy común en Corona, Jackson Heights y Elmhurst.",
      "Las sesiones en grupo pequeño rinden más: unas 38 horas con nuestro límite de tarifa grupal.",
    ],
  ),
  boroughGuide(
    "free-tutoring-bronx", "Bronx",
    "Las familias del Bronx pueden recibir becas de tutoría de hasta $1,700 al año, de kínder a 12.º grado, pagadas directamente a un tutor aprobado en el condado.",
    ["Mott Haven", "Highbridge", "Morrisania", "Fordham", "Kingsbridge", "Riverdale", "Soundview", "Throgs Neck", "Pelham", "Williamsbridge", "Co-op City", "West Farms"],
    [
      "La mayoría de los hogares del Bronx están por debajo del límite de ingresos, así que la mayoría de los estudiantes de escuelas públicas pueden solicitar.",
      "Ofrecemos ayuda en español. Indique su idioma preferido en el formulario.",
      "Las organizaciones comunitarias y programas después de clases del Bronx pueden solicitar ser proveedores en nuestra [página para tutores](/providers).",
    ],
  ),
  boroughGuide(
    "free-tutoring-staten-island", "Staten Island",
    "Las familias de Staten Island pueden recibir becas de tutoría de hasta $1,700 al año, de kínder a 12.º grado, pagadas directamente a un tutor aprobado en la isla.",
    ["St. George", "Stapleton", "Port Richmond", "New Springville", "Great Kills", "Tottenville", "Mariners Harbor", "New Dorp"],
    [
      "Staten Island es un solo distrito escolar (Distrito 31), así que un solo consejo de padres cubre todo el condado.",
      "Si su centro de tutoría local aún no está aprobado, pídale que [solicite](/providers/apply).",
      "Las sesiones deben ser fuera del hogar: en un centro, escuela, biblioteca o espacio comunitario.",
    ],
  ),
];

export const es: GuideSet = {
  lang: "es",
  htmlLang: "es",
  indexTitle: "Guías: crédito fiscal de $1,700 para becas y tutoría gratis en NYC",
  indexDescription: "Guías claras sobre el crédito fiscal federal para becas, y sobre becas de tutoría gratis para familias de NYC, condado por condado.",
  indexH1: "Guías en español",
  indexIntro: "Respuestas claras sobre el crédito fiscal federal para becas y la tutoría gratis para niños de la ciudad de Nueva York.",
  donorHeading: "Para donantes",
  familyHeading: "Para familias",
  updated: "Actualizado el 20 de diciembre de 2026",
  notAdvice: "Esta guía es información general, no asesoría fiscal. Consulte a su preparador de impuestos sobre su situación.",
  faqHeading: "Preguntas frecuentes",
  related: "Más guías",
  donorCta: { h: "Done hasta $1,700. Recupérelo todo.", p: "Una donación completa financia ~1 año de tutoría para un estudiante de NYC.", button: "Donar" },
  familyCta: { h: "Tutoría para su hijo", p: "Inscríbase en la lista de interés 2027–28. Toma dos minutos y solicitar es gratis.", button: "Inscribirse" },
  providersLine: (n, b) => (n > 0 ? `${n} proveedor${n === 1 ? "" : "es"} de tutoría aprobado${n === 1 ? "" : "s"} en ${b} hasta ahora. [Verlos](/tutors).` : `Estamos aprobando a los primeros proveedores en ${b}. [Buscar tutor](/tutors).`),
  guides,
};
