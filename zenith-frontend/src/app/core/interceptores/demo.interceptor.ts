import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { delay, of } from 'rxjs';
import { environment } from '../environments/environment';
import {
    DEMO_ABONOS,
    DEMO_ACTIVIDADES,
    DEMO_AVATARES,
    DEMO_BITACORA,
    DEMO_CATEGORIAS,
    DEMO_EJERCICIOS,
    DEMO_ENTRENAMIENTO_DETALLE,
    DEMO_ESTADISTICAS,
    DEMO_EVENTOS,
    DEMO_HABITOS,
    DEMO_HISTORIAL_ENTRENAMIENTOS,
    DEMO_MAPA_ESTADISTICAS,
    DEMO_METODOS_PAGO,
    DEMO_MOVIMIENTOS,
    DEMO_NOTAS,
    DEMO_PLAN_HOY,
    DEMO_PRESTAMOS,
    DEMO_RESUMEN,
    DEMO_SPLIT_DETALLE,
    DEMO_SPLITS,
    DEMO_TIPOS_HABITO,
    DEMO_USUARIO,
    esModoDemo
} from '../demo/demo-data';

const respuesta = (body: unknown) =>
    of(new HttpResponse({ status: 200, body })).pipe(delay(140));

const rutaSinApi = (url: string) => url.replace(environment.apiUrl, '').split('?')[0];

export const demoInterceptor: HttpInterceptorFn = (req, next) => {
    if (!esModoDemo()) {
        return next(req);
    }

    const ruta = rutaSinApi(req.url);

    if (req.method === 'GET') {
        if (ruta === '/usuario/perfil') return respuesta(DEMO_USUARIO);
        if (ruta === '/dashboard') return respuesta(DEMO_RESUMEN);
        if (ruta === '/habito/tipos') return respuesta(DEMO_TIPOS_HABITO);
        if (ruta === '/habito') return respuesta(DEMO_HABITOS);
        if (ruta === '/estadisticas/mapa') return respuesta(DEMO_MAPA_ESTADISTICAS);
        if (ruta === '/estadisticas') return respuesta(DEMO_ESTADISTICAS);
        if (ruta === '/bitacora') return respuesta(DEMO_BITACORA);
        if (ruta === '/eventos') return respuesta(DEMO_EVENTOS);
        if (ruta === '/actividades') return respuesta(DEMO_ACTIVIDADES);
        if (ruta === '/notas') return respuesta(DEMO_NOTAS);
        if (ruta === '/metodos-pago') return respuesta(DEMO_METODOS_PAGO);
        if (ruta === '/categorias') return respuesta(DEMO_CATEGORIAS);
        if (ruta === '/movimientos') return respuesta(DEMO_MOVIMIENTOS);
        if (ruta === '/prestamos') return respuesta(DEMO_PRESTAMOS);
        if (ruta.match(/^\/prestamos\/\d+\/abonos$/)) return respuesta(DEMO_ABONOS);
        if (ruta.match(/^\/prestamos\/\d+$/)) return respuesta(DEMO_PRESTAMOS[0]);
        if (ruta === '/entrenamientos/hoy') return respuesta(DEMO_PLAN_HOY);
        if (ruta === '/entrenamientos') return respuesta(DEMO_HISTORIAL_ENTRENAMIENTOS);
        if (ruta.match(/^\/entrenamientos\/\d+$/)) return respuesta(DEMO_ENTRENAMIENTO_DETALLE);
        if (ruta === '/splits') return respuesta(DEMO_SPLITS);
        if (ruta.match(/^\/splits\/\d+$/)) return respuesta(DEMO_SPLIT_DETALLE);
        if (ruta === '/ejercicios') return respuesta(DEMO_EJERCICIOS);
        if (ruta === '/avatares') return respuesta(DEMO_AVATARES);
        return respuesta([]);
    }

    if (req.method === 'POST') {
        if (ruta === '/habito') return respuesta({ message: 'Hábito creado (demo)', id_habito: 99 });
        if (ruta === '/eventos') return respuesta({ message: 'Evento creado (demo)', id_evento: 99 });
        if (ruta === '/actividades') {
            const body = (req.body ?? {}) as Record<string, unknown>;
            return respuesta({
                message: 'Actividad creada (demo)',
                actividad: { ...body, id_actividad: 99, estado: 'PENDIENTE' }
            });
        }
        if (ruta === '/notas') {
            const body = (req.body ?? {}) as { contenido?: string };
            return respuesta({
                message: 'Nota guardada (demo)',
                nota: { id_nota: 99, fecha: new Date().toISOString().slice(0, 10), contenido: body.contenido ?? '' }
            });
        }
        if (ruta === '/metodos-pago') {
            const body = (req.body ?? {}) as Record<string, unknown>;
            return respuesta({
                message: 'Método creado (demo)',
                metodo: { ...body, id_metodo: 99, saldo_actual: body['saldo_inicial'] ?? 0 }
            });
        }
        if (ruta === '/categorias') {
            const body = (req.body ?? {}) as Record<string, unknown>;
            return respuesta({ message: 'Categoría creada (demo)', categoria: { ...body, id_categoria: 99 } });
        }
        if (ruta === '/movimientos') {
            const body = (req.body ?? {}) as Record<string, unknown>;
            return respuesta({ message: 'Movimiento registrado (demo)', movimiento: { ...body, id_movimiento: 99 } });
        }
        if (ruta === '/prestamos') {
            const body = (req.body ?? {}) as Record<string, unknown>;
            return respuesta({
                message: 'Préstamo creado (demo)',
                prestamo: { ...body, id_prestamo: 99, saldo_pendiente: body['monto_total'], estado: 'ACTIVO' }
            });
        }
        if (ruta.match(/^\/prestamos\/\d+\/abonos$/)) {
            return respuesta({ message: 'Abono registrado (demo)', prestamo: DEMO_PRESTAMOS[0] });
        }
        if (ruta === '/entrenamientos') {
            return respuesta({ message: 'Entrenamiento iniciado (demo)', entrenamiento: { id_entrenamiento: 99 } });
        }
        if (ruta.match(/^\/entrenamientos\/\d+\/series$/)) return respuesta({ message: 'Serie guardada (demo)' });
        if (ruta === '/splits') return respuesta({ message: 'Split creado (demo)' });
        if (ruta.match(/^\/splits\/\d+\/sesiones$/)) return respuesta({ message: 'Sesión creada (demo)' });
        if (ruta === '/ejercicios') return respuesta({ message: 'Ejercicio creado (demo)' });
        return respuesta({ message: 'Cambio simulado en modo demostración' });
    }

    if (req.method === 'PUT') {
        if (ruta === '/bitacora') return respuesta({ message: 'Progreso simulado', estado: 'COMPLETADO', valor_realizado: null });
        if (ruta.match(/^\/prestamos\/\d+\/abonos$/)) return respuesta({ message: 'Abono simulado', prestamo: DEMO_PRESTAMOS[0] });
        if (ruta.match(/^\/entrenamientos\/\d+\/finalizar$/)) return respuesta({ message: 'Entrenamiento finalizado (demo)' });
        if (ruta.match(/^\/splits\/\d+\/activar$/)) return respuesta({ message: 'Split activado (demo)' });
        return respuesta({ message: 'Cambio guardado (demo)' });
    }

    if (req.method === 'DELETE') {
        return respuesta({ message: 'Elemento eliminado (demo)' });
    }

    return respuesta({ message: 'Acción simulada en modo demostración' });
};
