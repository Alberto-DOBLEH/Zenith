import type { Usuario } from '../servicios/auth.service';

export const CLAVE_MODO_DEMO = 'zenith_demo';
export const TOKEN_DEMO = 'demo-local';

export const esModoDemo = (): boolean =>
    typeof localStorage !== 'undefined' && localStorage.getItem(CLAVE_MODO_DEMO) === '1';

export const activarModoDemo = (): void => {
    localStorage.setItem(CLAVE_MODO_DEMO, '1');
    localStorage.setItem('zenith_token', TOKEN_DEMO);
};

export const desactivarModoDemo = (): void => {
    localStorage.removeItem(CLAVE_MODO_DEMO);
};

const pad = (n: number) => String(n).padStart(2, '0');

const aFecha = (fecha: Date): string =>
    `${fecha.getFullYear()}-${pad(fecha.getMonth() + 1)}-${pad(fecha.getDate())}`;

const fecha = (offset = 0): string => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return aFecha(d);
};

const instante = (offsetDias: number, hora: number, minutos = 0): string => {
    const d = new Date();
    d.setDate(d.getDate() + offsetDias);
    d.setHours(hora, minutos, 0, 0);
    return d.toISOString();
};

export const DEMO_USUARIO: Usuario = {
    id_usuario: 1,
    nombre: 'Alberto',
    primer_apellido: 'Doble',
    segundo_apellido: 'Hernández',
    correo: 'demo@zenith.app',
    telefono: '8123456789',
    username: 'demo',
    fecha_nacimiento: '1998-05-14',
    pais: 'México',
    avatar: 1,
    foto_perfil: null,
    estado: 'ACTIVO'
};

export const DEMO_TIPOS_HABITO = [
    { id_tipo_habito: 1, nombre: 'Normal' },
    { id_tipo_habito: 2, nombre: 'Tiempo' },
    { id_tipo_habito: 3, nombre: 'Repetición' },
    { id_tipo_habito: 4, nombre: 'Evitado' }
];

export const DEMO_HABITOS = [
    {
        id_habito: 1,
        tipo_habito: 1,
        tipo_nombre: 'Normal',
        nombre: 'Leer 20 minutos',
        descripcion: 'Un capítulo antes de dormir.',
        meta: null,
        unidad: null,
        frecuencia: 'DIARIO',
        dia_del_mes: null,
        estado: 'ACTIVO',
        fecha_creacion: '2026-09-01',
        pomodoro_habilitado: false,
        dias: []
    },
    {
        id_habito: 2,
        tipo_habito: 4,
        tipo_nombre: 'Evitado',
        nombre: 'No usar redes antes de dormir',
        descripcion: 'Evitar pantallas después de las 22:00.',
        meta: null,
        unidad: null,
        frecuencia: 'DIARIO',
        dia_del_mes: null,
        estado: 'ACTIVO',
        fecha_creacion: '2026-09-03',
        pomodoro_habilitado: false,
        dias: []
    },
    {
        id_habito: 3,
        tipo_habito: 2,
        tipo_nombre: 'Tiempo',
        nombre: 'Estudiar Angular',
        descripcion: 'Sesión de enfoque con el temporizador.',
        meta: 50,
        unidad: 'min',
        frecuencia: 'SEMANAL',
        dia_del_mes: null,
        estado: 'ACTIVO',
        fecha_creacion: '2026-09-05',
        pomodoro_habilitado: true,
        dias: ['LUNES', 'MIERCOLES', 'VIERNES']
    },
    {
        id_habito: 4,
        tipo_habito: 3,
        tipo_nombre: 'Repetición',
        nombre: 'Flexiones',
        descripcion: 'Tres series durante el día.',
        meta: 30,
        unidad: 'repeticiones',
        frecuencia: 'DIARIO',
        dia_del_mes: null,
        estado: 'ACTIVO',
        fecha_creacion: '2026-10-01',
        pomodoro_habilitado: false,
        dias: []
    },
    {
        id_habito: 5,
        tipo_habito: 1,
        tipo_nombre: 'Normal',
        nombre: 'Tomar 2 L de agua',
        descripcion: null,
        meta: null,
        unidad: null,
        frecuencia: 'DIARIO',
        dia_del_mes: null,
        estado: 'ACTIVO',
        fecha_creacion: '2026-10-10',
        pomodoro_habilitado: false,
        dias: []
    }
];

export const DEMO_RESUMEN = {
    fecha: fecha(),
    habitos: [
        { id_habito: 1, nombre: 'Leer 20 minutos', tipo_habito: 1, estado: 'COMPLETADO', valor_realizado: null },
        { id_habito: 2, nombre: 'No usar redes antes de dormir', tipo_habito: 4, estado: 'EVITADO', valor_realizado: null },
        { id_habito: 3, nombre: 'Estudiar Angular', tipo_habito: 2, estado: 'PARCIAL', valor_realizado: 25 },
        { id_habito: 4, nombre: 'Flexiones', tipo_habito: 3, estado: 'PARCIAL', valor_realizado: 18 },
        { id_habito: 5, nombre: 'Tomar 2 L de agua', tipo_habito: 1, estado: 'PENDIENTE', valor_realizado: null }
    ]
};

export const DEMO_ESTADISTICAS = {
    cumplimiento: 78,
    completados: 34,
    no_completados: 10,
    racha_actual: 6,
    racha_maxima: 14
};

const diasMapa = (desfase: number) =>
    Array.from({ length: 182 }, (_, i) => {
        const nivel = (i + desfase) % 11 === 0 ? 0 : (i + desfase) % 5 === 0 ? 1 : 2;
        return {
            fecha: fecha(-181 + i),
            estado: nivel === 2 ? 'COMPLETADO' : nivel === 1 ? 'PARCIAL' : 'RECAIDA',
            nivel
        };
    });

export const DEMO_MAPA_ESTADISTICAS = {
    periodo: 'semestre',
    inicio: fecha(-181),
    fin: fecha(),
    habitos: [
        {
            id_habito: 1,
            nombre: 'Leer 20 minutos',
            tipo_habito: 1,
            racha_actual: 6,
            racha_maxima: 14,
            dias: diasMapa(0)
        },
        {
            id_habito: 3,
            nombre: 'Estudiar Angular',
            tipo_habito: 2,
            racha_actual: 3,
            racha_maxima: 9,
            dias: diasMapa(3)
        }
    ]
};

export const DEMO_BITACORA = Array.from({ length: 7 }, (_, i) => ({
    fecha: fecha(-6 + i),
    total_programados: 5,
    completados: Math.min(5, 2 + (i % 4)),
    otros: i % 3
}));

export const DEMO_EVENTOS = [
    {
        id_evento: 1,
        titulo: 'Reunión de equipo',
        descripcion: 'Revisión semanal de avances.',
        fecha_inicio: instante(1, 10),
        fecha_fin: instante(1, 11),
        color: '#FF8A5B',
        avisos: [instante(1, 9, 45)]
    },
    {
        id_evento: 2,
        titulo: 'Gimnasio',
        descripcion: 'Sesión de empuje.',
        fecha_inicio: instante(0, 19),
        fecha_fin: instante(0, 20, 30),
        color: '#5EEAD4',
        avisos: [instante(0, 18, 45)]
    },
    {
        id_evento: 3,
        titulo: 'Café con Diego',
        descripcion: 'Ponernos al día.',
        fecha_inicio: instante(2, 17),
        fecha_fin: instante(2, 18),
        color: '#B39BFF',
        avisos: []
    },
    {
        id_evento: 4,
        titulo: 'Entrega del proyecto',
        descripcion: 'Subir la versión final.',
        fecha_inicio: instante(4, 9),
        fecha_fin: instante(4, 10),
        color: '#FBBF24',
        avisos: [instante(3, 9)]
    }
];

export const DEMO_ACTIVIDADES = [
    {
        id_actividad: 1,
        titulo: 'Pagar servicios',
        descripcion: 'Luz y agua.',
        fecha_limite: fecha(),
        estado: 'PENDIENTE',
        avisos: [instante(0, 9)]
    },
    {
        id_actividad: 2,
        titulo: 'Enviar reporte',
        descripcion: 'Incluir métricas del mes.',
        fecha_limite: fecha(1),
        estado: 'PENDIENTE',
        avisos: []
    },
    {
        id_actividad: 3,
        titulo: 'Comprar proteína',
        descripcion: null,
        fecha_limite: fecha(3),
        estado: 'PENDIENTE',
        avisos: []
    },
    {
        id_actividad: 4,
        titulo: 'Llamar al banco',
        descripcion: 'Revisar el estado de cuenta.',
        fecha_limite: fecha(-1),
        estado: 'COMPLETADA',
        avisos: []
    }
];

export const DEMO_NOTAS = [
    {
        id_nota: 3,
        fecha: fecha(),
        contenido: 'Hoy quiero avanzar con el rediseño del dashboard y dejar lista la vista móvil. La idea del modo demo es poder probar todo sin depender del backend.'
    },
    {
        id_nota: 2,
        fecha: fecha(-1),
        contenido: 'Ideas para la semana: ordenar las finanzas, cerrar el préstamo de la bici y probar una rutina de 4 días.'
    },
    {
        id_nota: 1,
        fecha: fecha(-3),
        contenido: 'Recordatorio: el progreso no tiene que ser perfecto, solo constante.'
    }
];

export const DEMO_METODOS_PAGO = [
    { id_metodo: 1, nombre: 'Efectivo', tipo: 'EFECTIVO', saldo_actual: 2450.5 },
    { id_metodo: 2, nombre: 'Débito BBVA', tipo: 'DEBITO', saldo_actual: 12800 },
    { id_metodo: 3, nombre: 'Crédito Nu', tipo: 'CREDITO', saldo_actual: -1500 }
];

export const DEMO_CATEGORIAS = [
    { id_categoria: 1, nombre: 'Comida', tipo: 'GASTO' },
    { id_categoria: 2, nombre: 'Transporte', tipo: 'GASTO' },
    { id_categoria: 3, nombre: 'Hogar', tipo: 'GASTO' },
    { id_categoria: 4, nombre: 'Ocio', tipo: 'GASTO' },
    { id_categoria: 5, nombre: 'Sueldo', tipo: 'ENTRADA' },
    { id_categoria: 6, nombre: 'Freelance', tipo: 'ENTRADA' }
];

export const DEMO_MOVIMIENTOS = [
    {
        id_movimiento: 4,
        id_metodo_pago: 2,
        id_categoria: 5,
        tipo_movimiento: 'ENTRADA',
        cantidad: 9500,
        fecha: fecha(),
        descripcion: 'Sueldo quincenal',
        id_metodo_pago_destino: null,
        metodo_nombre: 'Débito BBVA',
        metodo_destino_nombre: null,
        categoria_nombre: 'Sueldo',
        categoria_tipo: 'ENTRADA'
    },
    {
        id_movimiento: 3,
        id_metodo_pago: 2,
        id_categoria: 1,
        tipo_movimiento: 'GASTO',
        cantidad: 380,
        fecha: fecha(),
        descripcion: 'Supermercado',
        id_metodo_pago_destino: null,
        metodo_nombre: 'Débito BBVA',
        metodo_destino_nombre: null,
        categoria_nombre: 'Comida',
        categoria_tipo: 'GASTO'
    },
    {
        id_movimiento: 2,
        id_metodo_pago: 1,
        id_categoria: 2,
        tipo_movimiento: 'GASTO',
        cantidad: 120,
        fecha: fecha(),
        descripcion: 'Gasolina',
        id_metodo_pago_destino: null,
        metodo_nombre: 'Efectivo',
        metodo_destino_nombre: null,
        categoria_nombre: 'Transporte',
        categoria_tipo: 'GASTO'
    },
    {
        id_movimiento: 1,
        id_metodo_pago: 2,
        id_categoria: 6,
        tipo_movimiento: 'ENTRADA',
        cantidad: 1800,
        fecha: fecha(),
        descripcion: 'Diseño de landing',
        id_metodo_pago_destino: null,
        metodo_nombre: 'Débito BBVA',
        metodo_destino_nombre: null,
        categoria_nombre: 'Freelance',
        categoria_tipo: 'ENTRADA'
    }
];

export const DEMO_PRESTAMOS = [
    {
        id_prestamo: 1,
        tipo: 'ME_PRESTAN',
        persona: 'Diego',
        concepto: 'Bicicleta',
        monto_total: 4500,
        saldo_pendiente: 3000,
        fecha: fecha(-20),
        estado: 'ACTIVO',
        id_metodo_pago: 1,
        metodo_nombre: 'Efectivo',
        metodo_tipo: 'EFECTIVO'
    },
    {
        id_prestamo: 2,
        tipo: 'PRESTO',
        persona: 'Ana',
        concepto: 'Renta',
        monto_total: 1200,
        saldo_pendiente: 0,
        fecha: fecha(-40),
        estado: 'LIQUIDADO',
        id_metodo_pago: 2,
        metodo_nombre: 'Débito BBVA',
        metodo_tipo: 'DEBITO'
    }
];

export const DEMO_ABONOS = [
    {
        id_pago_prestamo: 1,
        monto: 1500,
        fecha: fecha(-8),
        id_metodo_pago: 1,
        id_movimiento: 10,
        metodo_nombre: 'Efectivo',
        metodo_tipo: 'EFECTIVO'
    }
];

export const DEMO_EJERCICIOS = [
    { id_ejercicio: 1, nombre: 'Press banca', grupo_muscular: 'Pecho' },
    { id_ejercicio: 2, nombre: 'Sentadilla', grupo_muscular: 'Pierna' },
    { id_ejercicio: 3, nombre: 'Peso muerto', grupo_muscular: 'Espalda' },
    { id_ejercicio: 4, nombre: 'Dominadas', grupo_muscular: 'Espalda' },
    { id_ejercicio: 5, nombre: 'Press militar', grupo_muscular: 'Hombro' },
    { id_ejercicio: 6, nombre: 'Curl bíceps', grupo_muscular: 'Brazo' },
    { id_ejercicio: 7, nombre: 'Extensión tríceps', grupo_muscular: 'Brazo' },
    { id_ejercicio: 8, nombre: 'Plancha', grupo_muscular: 'Core' }
];

export const DEMO_SPLITS = [
    { id_split: 1, nombre: 'Full Body', es_activo: true, sesiones: 3 },
    { id_split: 2, nombre: 'Push / Pull / Legs', es_activo: false, sesiones: 3 }
];

const receta = (ids: number[]) =>
    ids.map((id, orden) => {
        const ejercicio = DEMO_EJERCICIOS.find((e) => e.id_ejercicio === id)!;
        return {
            id_ejercicio: ejercicio.id_ejercicio,
            nombre: ejercicio.nombre,
            grupo_muscular: ejercicio.grupo_muscular,
            orden: orden + 1
        };
    });

export const DEMO_SPLIT_DETALLE = {
    id_split: 1,
    nombre: 'Full Body',
    es_activo: true,
    sesiones: [
        { id_sesion_plan: 1, nombre_sesion: 'Empuje', dia_asignado: 1, ejercicios: receta([1, 5, 7]) },
        { id_sesion_plan: 2, nombre_sesion: 'Tirón', dia_asignado: 3, ejercicios: receta([3, 4, 6]) },
        { id_sesion_plan: 3, nombre_sesion: 'Pierna', dia_asignado: 5, ejercicios: receta([2, 8]) }
    ]
};

const diaSemana = (() => {
    const dia = new Date().getDay();
    return dia === 0 ? 7 : dia;
})();

export const DEMO_PLAN_HOY = {
    fecha: fecha(),
    dia_semana: diaSemana,
    split: { id_split: 1, nombre: 'Full Body' },
    sesion: { id_sesion_plan: 1, nombre_sesion: 'Empuje', dia_asignado: 1 },
    entrenamiento_activo: null,
    ejercicios: [
        {
            id_ejercicio: 1,
            nombre: 'Press banca',
            grupo_muscular: 'Pecho',
            orden: 1,
            pr: { peso: 70, unidad_peso: 'kg', repeticiones: 8, fecha: fecha(-18) },
            ultima_vez: {
                fecha: fecha(-5),
                series: [
                    { numero_serie: 1, repeticiones: 10, peso: 60, unidad_peso: 'kg' },
                    { numero_serie: 2, repeticiones: 8, peso: 65, unidad_peso: 'kg' },
                    { numero_serie: 3, repeticiones: 8, peso: 70, unidad_peso: 'kg' }
                ]
            }
        },
        {
            id_ejercicio: 5,
            nombre: 'Press militar',
            grupo_muscular: 'Hombro',
            orden: 2,
            pr: { peso: 35, unidad_peso: 'kg', repeticiones: 10, fecha: fecha(-30) },
            ultima_vez: null
        },
        {
            id_ejercicio: 7,
            nombre: 'Extensión tríceps',
            grupo_muscular: 'Brazo',
            orden: 3,
            pr: null,
            ultima_vez: null
        }
    ]
};

export const DEMO_HISTORIAL_ENTRENAMIENTOS = [
    {
        id_entrenamiento: 1,
        id_sesion_plan: 1,
        nombre_sesion: 'Empuje',
        id_split: 1,
        nombre_split: 'Full Body',
        fecha_inicio: instante(-2, 19),
        fecha_fin: instante(-2, 20, 12),
        ejercicios: 3,
        series: 9,
        duracion_minutos: 72
    },
    {
        id_entrenamiento: 2,
        id_sesion_plan: 2,
        nombre_sesion: 'Tirón',
        id_split: 1,
        nombre_split: 'Full Body',
        fecha_inicio: instante(-4, 18, 30),
        fecha_fin: instante(-4, 19, 30),
        ejercicios: 3,
        series: 8,
        duracion_minutos: 60
    }
];

export const DEMO_ENTRENAMIENTO_DETALLE = {
    id_entrenamiento: 1,
    id_sesion_plan: 1,
    nombre_sesion: 'Empuje',
    id_split: 1,
    nombre_split: 'Full Body',
    fecha_inicio: instante(-2, 19),
    fecha_fin: instante(-2, 20, 12),
    duracion_minutos: 72,
    ejercicios: [
        {
            id_ejercicio: 1,
            nombre: 'Press banca',
            grupo_muscular: 'Pecho',
            orden: 1,
            series: [
                { id_serie: 1, id_ejercicio: 1, numero_serie: 1, repeticiones: 10, peso: 60, unidad_peso: 'kg' },
                { id_serie: 2, id_ejercicio: 1, numero_serie: 2, repeticiones: 8, peso: 65, unidad_peso: 'kg' }
            ]
        }
    ]
};

export const DEMO_AVATARES = Array.from({ length: 6 }, (_, i) => ({
    id_avatar: i + 1,
    nombre: `Avatar ${i + 1}`,
    ruta_imagen: `/assets/avatares/av-${i + 1}.png`
}));
