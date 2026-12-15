export type TipoCentro = "Colegio" | "Instituto" | "Formacion_Profesional" | "Universidad";
export type PlanLicencia = "Starter_Aula" | "Campus_Pro" | "Enterprise_Red";
export type RolUsuario = "admin_centro" | "docente" | "estudiante";
export type PerfilAccesibilidad =
  | "ninguno"
  | "visual"
  | "auditiva"
  | "cognitiva"
  | "lengua_signos"
  | "multimodal";
export type ModuloSesion = "visual" | "auditivo" | "cognitivo" | "signos_a_voz" | "voz_a_signos";

export interface Centro {
  id: number;
  nombre: string;
  tipo_centro: TipoCentro;
  ciudad: string;
  plan_licencia: PlanLicencia;
  alumnos_activos: number;
  fecha_alta: string;
  codigo_acceso: string;
}

export interface Usuario {
  id: number;
  centro_id: number;
  nombre_completo: string;
  email: string;
  rol: RolUsuario;
  perfil_accesibilidad: PerfilAccesibilidad;
  preferencia_contraste: boolean;
  escala_fuente: number;
}

export interface Material {
  id: number;
  centro_id: number;
  autor_id: number;
  asignatura: string;
  titulo: string;
  contenido_original: string;
  version_lectura_facil: string;
  pasos_cognitivos: string[];
  descripcion_visual_audio: string;
  transcripcion_clase: string;
  glosas_lse: string[];
  origen_pdf_nombre?: string | null;
  origen_pdf_paginas?: number | null;
  origen_pdf_paginas_ocr?: number | null;
  creado_en: string;
}

export interface Signo {
  id: number;
  centro_id: number | null;
  palabra_clave: string;
  glosa_lse: string;
  categoria: string;
  configuracion_manual: string;
  ubicacion_espacial: string;
  movimiento: string;
  expresion_facial: string;
  url_foto: string;
  url_video: string;
}

export interface Sesion {
  id: number;
  centro_id: number;
  usuario_id: number | null;
  material_id: number | null;
  modulo: ModuloSesion;
  motor_procesamiento: string;
  latencia_ms: number;
  tiempo_ahorrado_seg: number;
  fecha_sesion: string;
}

export interface DistribucionModulo {
  modulo: ModuloSesion;
  total: number;
  porcentaje: number;
  tiempo_ahorrado_seg: number;
}

export interface KpisCentro {
  totalMateriales: number;
  totalSesiones: number;
  minutosAhorrados: number;
  distribucion: DistribucionModulo[];
}

export interface PreferenciasAccesibilidad {
  altoContraste: boolean;
  dislexia: boolean;
  escalaFuente: number;
  guiaLectura: boolean;
}

export interface AdaptacionDraft {
  asignatura: string;
  titulo: string;
  contenido: string;
  descripcionGrafica: string;
}

export interface GlosaTraducida {
  glosa: string;
  signo: Signo | null;
}

export interface LineaTranscripcion {
  marca: string;
  texto: string;
}

export interface TerminoGlosario {
  termino: string;
  explicacion: string;
}

export interface ResultadoSimplificacion {
  texto: string;
  ideasClave: string[];
  pasos: string[];
  glosario: TerminoGlosario[];
  palabrasOriginales: number;
  palabrasSimplificadas: number;
}

export type PerfilSensorial = "calma" | "alto-contraste" | "dislexia-focus" | "alerta-visual" | "lectura-facil";
export type ModuloPrioritario = "visual" | "auditivo" | "cognitivo" | "signos" | "multimodal";
export type PulsoVisual = "none" | "success" | "voice" | "sign" | "error";

export interface EstadoSensorial {
  perfil: PerfilSensorial;
  escalaFuente: number;
  guiaLectura: boolean;
  reglaLectura: boolean;
  moduloPrioritario: ModuloPrioritario;
  pulso: PulsoVisual;
  rolActivo: RolUsuario | null;
  usuarioActivoNombre: string | null;
}

export interface PasaporteAlumno {
  usuario: Usuario;
  perfil: PerfilSensorial;
  escalaFuente: number;
  modulo: ModuloPrioritario;
}
