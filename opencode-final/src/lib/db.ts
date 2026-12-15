import mysql, { type Pool, type ResultSetHeader, type RowDataPacket } from "mysql2/promise";

import type {
  Centro,
  DistribucionModulo,
  KpisCentro,
  Material,
  ModuloSesion,
  Sesion,
  Signo,
  Usuario,
} from "@/lib/types";

type SqlValue = string | number | null;
type DbRow = RowDataPacket & Record<string, unknown>;

interface DbGlobal {
  lexibridgePool?: Pool;
}

const globalForDb = globalThis as unknown as DbGlobal;

function createPool(): Pool {
  const useSsl = /^(1|true|yes)$/i.test((process.env.DB_SSL ?? "").trim());
  return mysql.createPool({
    host: process.env.DB_HOST ?? "127.0.0.1",
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? "root",
    password: process.env.DB_PASSWORD ?? "",
    database: process.env.DB_NAME ?? "lexibridge_db",
    waitForConnections: true,
    connectionLimit: 12,
    queueLimit: 0,
    charset: "utf8mb4",
    ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
  });
}

const pool = globalForDb.lexibridgePool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  globalForDb.lexibridgePool = pool;
}

export interface CreateMaterialInput {
  centroId: number;
  autorId: number;
  asignatura: string;
  titulo: string;
  contenido: string;
  versionLecturaFacil: string;
  pasosCognitivos: string[];
  descripcionVisualAudio: string;
  transcripcionClase: string;
  glosasLse: string[];
  latenciaMs: number;
  tiempoAhorradoSeg: number;
}

export interface CreateSignoInput {
  centroId: number;
  urlFoto: string;
  urlVideo: string;
  palabraClave: string;
  glosaLse: string;
  categoria: string;
  configuracionManual: string;
  ubicacionEspacial: string;
  movimiento: string;
  expresionFacial: string;
}

export interface CreateSesionInput {
  centroId: number;
  usuarioId: number;
  materialId: number | null;
  modulo: ModuloSesion;
  motorProcesamiento: string;
  latenciaMs: number;
  tiempoAhorradoSeg: number;
}

export interface UsuarioAuth extends Usuario {
  pin_hash: string | null;
}

export interface UpdateMaterialInput {
  id: number;
  centroId: number;
  asignatura: string;
  titulo: string;
  contenido: string;
  versionLecturaFacil: string;
  pasosCognitivos: string[];
  descripcionVisualAudio: string;
  transcripcionClase: string;
  glosasLse: string[];
  origenPdfNombre?: string | null;
  origenPdfPaginas?: number | null;
  origenPdfPaginasOcr?: number | null;
}

function num(value: unknown): number {
  const parsed = typeof value === "number" ? value : Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function bool(value: unknown): boolean {
  return value === 1 || value === true;
}

function str(value: unknown): string {
  return typeof value === "string" ? value : value === null || value === undefined ? "" : String(value);
}

function iso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  return str(value);
}

function nullableNumber(value: unknown): number | null {
  return value === null || value === undefined || value === "" ? null : num(value);
}

function stringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }
  if (typeof value === "string") {
    try {
      const parsed: unknown = JSON.parse(value);
      return Array.isArray(parsed)
        ? parsed.filter((item): item is string => typeof item === "string")
        : [];
    } catch {
      return [];
    }
  }
  return [];
}

async function rows<T>(sql: string, values: SqlValue[] = []): Promise<T[]> {
  const [result] = await pool.execute(sql, values);
  return result as T[];
}

function mapCentro(row: DbRow): Centro {
  return {
    id: num(row.id),
    nombre: str(row.nombre),
    tipo_centro: str(row.tipo_centro) as Centro["tipo_centro"],
    ciudad: str(row.ciudad),
    plan_licencia: str(row.plan_licencia) as Centro["plan_licencia"],
    alumnos_activos: num(row.alumnos_activos),
    fecha_alta: iso(row.fecha_alta).slice(0, 10),
    codigo_acceso: str(row.codigo_acceso),
  };
}

function mapUsuario(row: DbRow): Usuario {
  return {
    id: num(row.id),
    centro_id: num(row.centro_id),
    nombre_completo: str(row.nombre_completo),
    email: str(row.email),
    rol: str(row.rol) as Usuario["rol"],
    perfil_accesibilidad: str(row.perfil_accesibilidad) as Usuario["perfil_accesibilidad"],
    preferencia_contraste: bool(row.preferencia_contraste),
    escala_fuente: num(row.escala_fuente),
  };
}

function mapMaterial(row: DbRow): Material {
  return {
    id: num(row.id),
    centro_id: num(row.centro_id),
    autor_id: num(row.autor_id),
    asignatura: str(row.asignatura),
    titulo: str(row.titulo),
    contenido_original: str(row.contenido_original),
    version_lectura_facil: str(row.version_lectura_facil),
    pasos_cognitivos: stringArray(row.pasos_cognitivos),
    descripcion_visual_audio: str(row.descripcion_visual_audio),
    transcripcion_clase: str(row.transcripcion_clase),
    glosas_lse: stringArray(row.glosas_lse),
    origen_pdf_nombre: row.origen_pdf_nombre ? str(row.origen_pdf_nombre) : null,
    origen_pdf_paginas: row.origen_pdf_paginas === null || row.origen_pdf_paginas === undefined ? null : num(row.origen_pdf_paginas),
    origen_pdf_paginas_ocr: row.origen_pdf_paginas_ocr === null || row.origen_pdf_paginas_ocr === undefined ? null : num(row.origen_pdf_paginas_ocr),
    creado_en: iso(row.creado_en),
  };
}

function mapSigno(row: DbRow): Signo {
  return {
    id: num(row.id),
    centro_id: nullableNumber(row.centro_id),
    palabra_clave: str(row.palabra_clave),
    glosa_lse: str(row.glosa_lse),
    categoria: str(row.categoria),
    configuracion_manual: str(row.configuracion_manual),
    ubicacion_espacial: str(row.ubicacion_espacial),
    movimiento: str(row.movimiento),
    expresion_facial: str(row.expresion_facial),
    url_foto: str(row.url_foto),
    url_video: str(row.url_video),
  };
}

function mapSesion(row: DbRow): Sesion {
  return {
    id: num(row.id),
    centro_id: num(row.centro_id),
    usuario_id: nullableNumber(row.usuario_id),
    material_id: nullableNumber(row.material_id),
    modulo: str(row.modulo) as ModuloSesion,
    motor_procesamiento: str(row.motor_procesamiento),
    latencia_ms: num(row.latencia_ms),
    tiempo_ahorrado_seg: num(row.tiempo_ahorrado_seg),
    fecha_sesion: iso(row.fecha_sesion),
  };
}

export async function getCentros(): Promise<Centro[]> {
  const result = await rows<DbRow>(
    "SELECT id, nombre, tipo_centro, ciudad, plan_licencia, alumnos_activos, fecha_alta, codigo_acceso FROM lexibridge_db.centros_educativos ORDER BY id",
  );
  return result.map(mapCentro);
}

export async function getCentroPorId(id: number): Promise<Centro | null> {
  const result = await rows<DbRow>(
    "SELECT id, nombre, tipo_centro, ciudad, plan_licencia, alumnos_activos, fecha_alta, codigo_acceso FROM lexibridge_db.centros_educativos WHERE id = ?",
    [id],
  );
  return result.length > 0 ? mapCentro(result[0]) : null;
}

export async function getUsuarios(centroId?: number): Promise<Usuario[]> {
  const result =
    centroId && centroId > 0
      ? await rows<DbRow>(
          "SELECT id, centro_id, nombre_completo, email, rol, perfil_accesibilidad, preferencia_contraste, escala_fuente FROM lexibridge_db.usuarios WHERE centro_id = ? ORDER BY id",
          [centroId],
        )
      : await rows<DbRow>(
          "SELECT id, centro_id, nombre_completo, email, rol, perfil_accesibilidad, preferencia_contraste, escala_fuente FROM lexibridge_db.usuarios ORDER BY id",
        );
  return result.map(mapUsuario);
}

function mapUsuarioAuth(row: DbRow): UsuarioAuth {
  return {
    ...mapUsuario(row),
    pin_hash: row.pin_hash === null || row.pin_hash === undefined ? null : str(row.pin_hash),
  };
}

export async function getUsuarioPorId(id: number): Promise<Usuario | null> {
  const result = await rows<DbRow>(
    "SELECT id, centro_id, nombre_completo, email, rol, perfil_accesibilidad, preferencia_contraste, escala_fuente FROM lexibridge_db.usuarios WHERE id = ?",
    [id],
  );
  return result.length > 0 ? mapUsuario(result[0]) : null;
}

const USER_AUTH_COLS = "id, centro_id, nombre_completo, email, rol, perfil_accesibilidad, preferencia_contraste, escala_fuente, pin_hash";
const USER_COLS = "id, centro_id, nombre_completo, email, rol, perfil_accesibilidad, preferencia_contraste, escala_fuente";

async function queryUsuariosAuth(sqlAuth: string, sqlBase: string, values: SqlValue[]): Promise<DbRow[]> {
  try {
    return await rows<DbRow>(sqlAuth, values);
  } catch {
    return await rows<DbRow>(sqlBase, values);
  }
}

export async function getUsuarioAuthPorId(id: number): Promise<UsuarioAuth | null> {
  const result = await queryUsuariosAuth(
    `SELECT ${USER_AUTH_COLS} FROM lexibridge_db.usuarios WHERE id = ?`,
    `SELECT ${USER_COLS} FROM lexibridge_db.usuarios WHERE id = ?`,
    [id],
  );
  return result.length > 0 ? mapUsuarioAuth(result[0]) : null;
}

export async function getUsuarioPorEmailCentro(email: string, centroId: number): Promise<UsuarioAuth | null> {
  const result = await queryUsuariosAuth(
    `SELECT ${USER_AUTH_COLS} FROM lexibridge_db.usuarios WHERE email = ? AND centro_id = ? LIMIT 1`,
    `SELECT ${USER_COLS} FROM lexibridge_db.usuarios WHERE email = ? AND centro_id = ? LIMIT 1`,
    [email, centroId],
  );
  return result.length > 0 ? mapUsuarioAuth(result[0]) : null;
}

export async function getUsuariosAuthPorCentro(centroId: number): Promise<UsuarioAuth[]> {
  const result = await queryUsuariosAuth(
    `SELECT ${USER_AUTH_COLS} FROM lexibridge_db.usuarios WHERE centro_id = ? ORDER BY rol, nombre_completo`,
    `SELECT ${USER_COLS} FROM lexibridge_db.usuarios WHERE centro_id = ? ORDER BY rol, nombre_completo`,
    [centroId],
  );
  return result.map(mapUsuarioAuth);
}

export async function guardarPinUsuario(usuarioId: number, pinHash: string): Promise<void> {
  await pool.execute("UPDATE lexibridge_db.usuarios SET pin_hash = ? WHERE id = ?", [pinHash, usuarioId]);
}

const MATERIAL_COLS = "id, centro_id, autor_id, asignatura, titulo, contenido_original, version_lectura_facil, pasos_cognitivos, descripcion_visual_audio, transcripcion_clase, glosas_lse, creado_en";
const MATERIAL_COLS_EXT = "id, centro_id, autor_id, asignatura, titulo, contenido_original, version_lectura_facil, pasos_cognitivos, descripcion_visual_audio, transcripcion_clase, glosas_lse, origen_pdf_nombre, origen_pdf_paginas, origen_pdf_paginas_ocr, creado_en";

async function queryMateriales(sqlExt: string, sqlBase: string, values: SqlValue[]): Promise<DbRow[]> {
  try {
    return await rows<DbRow>(sqlExt, values);
  } catch {
    return await rows<DbRow>(sqlBase, values);
  }
}

export async function getMateriales(centroId?: number): Promise<Material[]> {
  const result =
    centroId && centroId > 0
      ? await queryMateriales(
          `SELECT ${MATERIAL_COLS_EXT} FROM lexibridge_db.materiales_educativos WHERE centro_id = ? ORDER BY id DESC`,
          `SELECT ${MATERIAL_COLS} FROM lexibridge_db.materiales_educativos WHERE centro_id = ? ORDER BY id DESC`,
          [centroId],
        )
      : await queryMateriales(
          `SELECT ${MATERIAL_COLS_EXT} FROM lexibridge_db.materiales_educativos ORDER BY id DESC`,
          `SELECT ${MATERIAL_COLS} FROM lexibridge_db.materiales_educativos ORDER BY id DESC`,
          [],
        );
  return result.map(mapMaterial);
}

export async function getMaterialPorId(id: number): Promise<Material | null> {
  const result = await queryMateriales(
    `SELECT ${MATERIAL_COLS_EXT} FROM lexibridge_db.materiales_educativos WHERE id = ?`,
    `SELECT ${MATERIAL_COLS} FROM lexibridge_db.materiales_educativos WHERE id = ?`,
    [id],
  );
  return result.length > 0 ? mapMaterial(result[0]) : null;
}

export async function getMaterialPorIdCentro(id: number, centroId: number): Promise<Material | null> {
  const result = await queryMateriales(
    `SELECT ${MATERIAL_COLS_EXT} FROM lexibridge_db.materiales_educativos WHERE id = ? AND centro_id = ?`,
    `SELECT ${MATERIAL_COLS} FROM lexibridge_db.materiales_educativos WHERE id = ? AND centro_id = ?`,
    [id, centroId],
  );
  return result.length > 0 ? mapMaterial(result[0]) : null;
}

export async function getSignos(centroId?: number): Promise<Signo[]> {
  const result =
    centroId && centroId > 0
      ? await rows<DbRow>(
          "SELECT id, centro_id, palabra_clave, glosa_lse, categoria, configuracion_manual, ubicacion_espacial, movimiento, expresion_facial, url_foto, url_video FROM lexibridge_db.diccionario_signos WHERE centro_id IS NULL OR centro_id = ? ORDER BY id",
          [centroId],
        )
      : await rows<DbRow>(
          "SELECT id, centro_id, palabra_clave, glosa_lse, categoria, configuracion_manual, ubicacion_espacial, movimiento, expresion_facial, url_foto, url_video FROM lexibridge_db.diccionario_signos ORDER BY id",
        );
  return result.map(mapSigno);
}

export async function getSignoPorId(id: number): Promise<Signo | null> {
  const result = await rows<DbRow>(
    "SELECT id, centro_id, palabra_clave, glosa_lse, categoria, configuracion_manual, ubicacion_espacial, movimiento, expresion_facial, url_foto, url_video FROM lexibridge_db.diccionario_signos WHERE id = ?",
    [id],
  );
  return result.length > 0 ? mapSigno(result[0]) : null;
}

export async function getSesiones(centroId?: number): Promise<Sesion[]> {
  const result =
    centroId && centroId > 0
      ? await rows<DbRow>(
          "SELECT id, centro_id, usuario_id, material_id, modulo, motor_procesamiento, latencia_ms, tiempo_ahorrado_seg, fecha_sesion FROM lexibridge_db.sesiones_accesibilidad WHERE centro_id = ? ORDER BY id DESC",
          [centroId],
        )
      : await rows<DbRow>(
          "SELECT id, centro_id, usuario_id, material_id, modulo, motor_procesamiento, latencia_ms, tiempo_ahorrado_seg, fecha_sesion FROM lexibridge_db.sesiones_accesibilidad ORDER BY id DESC",
        );
  return result.map(mapSesion);
}

export async function getSesionPorId(id: number): Promise<Sesion | null> {
  const result = await rows<DbRow>(
    "SELECT id, centro_id, usuario_id, material_id, modulo, motor_procesamiento, latencia_ms, tiempo_ahorrado_seg, fecha_sesion FROM lexibridge_db.sesiones_accesibilidad WHERE id = ?",
    [id],
  );
  return result.length > 0 ? mapSesion(result[0]) : null;
}

export async function getKpisCentro(centroId: number): Promise<KpisCentro> {
  const [materialCount] = await rows<DbRow>(
    "SELECT COUNT(*) AS total FROM lexibridge_db.materiales_educativos WHERE centro_id = ?",
    [centroId],
  );
  const [sessionCount] = await rows<DbRow>(
    "SELECT COUNT(*) AS total, COALESCE(SUM(tiempo_ahorrado_seg), 0) AS segundos FROM lexibridge_db.sesiones_accesibilidad WHERE centro_id = ?",
    [centroId],
  );
  const grouped = await rows<DbRow>(
    "SELECT modulo, COUNT(*) AS total, COALESCE(SUM(tiempo_ahorrado_seg), 0) AS segundos FROM lexibridge_db.sesiones_accesibilidad WHERE centro_id = ? GROUP BY modulo ORDER BY total DESC",
    [centroId],
  );

  const totalSesiones = num(sessionCount?.total);
  const distribucion: DistribucionModulo[] = grouped.map((row) => ({
    modulo: str(row.modulo) as ModuloSesion,
    total: num(row.total),
    porcentaje: totalSesiones === 0 ? 0 : Math.round((num(row.total) / totalSesiones) * 100),
    tiempo_ahorrado_seg: num(row.segundos),
  }));

  return {
    totalMateriales: num(materialCount?.total),
    totalSesiones,
    minutosAhorrados: Math.round(num(sessionCount?.segundos) / 60),
    distribucion,
  };
}

export async function createMaterial(input: CreateMaterialInput & { origenPdfNombre?: string | null; origenPdfPaginas?: number | null; origenPdfPaginasOcr?: number | null }): Promise<Material | null> {
  const connection = await pool.getConnection();
  let materialId = 0;
  try {
    await connection.beginTransaction();
    let materialResult: ResultSetHeader;
    try {
      const [res] = await connection.execute(
        "INSERT INTO lexibridge_db.materiales_educativos (centro_id, autor_id, asignatura, titulo, contenido_original, version_lectura_facil, pasos_cognitivos, descripcion_visual_audio, transcripcion_clase, glosas_lse, origen_pdf_nombre, origen_pdf_paginas, origen_pdf_paginas_ocr) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [
          input.centroId,
          input.autorId,
          input.asignatura,
          input.titulo,
          input.contenido,
          input.versionLecturaFacil,
          JSON.stringify(input.pasosCognitivos),
          input.descripcionVisualAudio,
          input.transcripcionClase,
          JSON.stringify(input.glosasLse),
          input.origenPdfNombre ?? null,
          input.origenPdfPaginas ?? null,
          input.origenPdfPaginasOcr ?? null,
        ],
      );
      materialResult = res as ResultSetHeader;
    } catch {
      const [res] = await connection.execute(
        "INSERT INTO lexibridge_db.materiales_educativos (centro_id, autor_id, asignatura, titulo, contenido_original, version_lectura_facil, pasos_cognitivos, descripcion_visual_audio, transcripcion_clase, glosas_lse) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [
          input.centroId,
          input.autorId,
          input.asignatura,
          input.titulo,
          input.contenido,
          input.versionLecturaFacil,
          JSON.stringify(input.pasosCognitivos),
          input.descripcionVisualAudio,
          input.transcripcionClase,
          JSON.stringify(input.glosasLse),
        ],
      );
      materialResult = res as ResultSetHeader;
    }
    materialId = Number(materialResult.insertId);

    await connection.execute(
      "INSERT INTO lexibridge_db.sesiones_accesibilidad (centro_id, usuario_id, material_id, modulo, motor_procesamiento, latencia_ms, tiempo_ahorrado_seg) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [input.centroId, input.autorId, materialId, "cognitivo", "motor-lectura-facil", input.latenciaMs, input.tiempoAhorradoSeg],
    );
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  return getMaterialPorId(materialId);
}

export async function updateMaterial(input: UpdateMaterialInput): Promise<Material | null> {
  try {
    await pool.execute(
      "UPDATE lexibridge_db.materiales_educativos SET asignatura = ?, titulo = ?, contenido_original = ?, version_lectura_facil = ?, pasos_cognitivos = ?, descripcion_visual_audio = ?, transcripcion_clase = ?, glosas_lse = ?, origen_pdf_nombre = ?, origen_pdf_paginas = ?, origen_pdf_paginas_ocr = ? WHERE id = ? AND centro_id = ?",
      [
        input.asignatura, input.titulo, input.contenido, input.versionLecturaFacil,
        JSON.stringify(input.pasosCognitivos), input.descripcionVisualAudio, input.transcripcionClase,
        JSON.stringify(input.glosasLse), input.origenPdfNombre ?? null, input.origenPdfPaginas ?? null,
        input.origenPdfPaginasOcr ?? null, input.id, input.centroId,
      ],
    );
  } catch {
    await pool.execute(
      "UPDATE lexibridge_db.materiales_educativos SET asignatura = ?, titulo = ?, contenido_original = ?, version_lectura_facil = ?, pasos_cognitivos = ?, descripcion_visual_audio = ?, transcripcion_clase = ?, glosas_lse = ? WHERE id = ? AND centro_id = ?",
      [
        input.asignatura, input.titulo, input.contenido, input.versionLecturaFacil,
        JSON.stringify(input.pasosCognitivos), input.descripcionVisualAudio, input.transcripcionClase,
        JSON.stringify(input.glosasLse), input.id, input.centroId,
      ],
    );
  }
  return getMaterialPorIdCentro(input.id, input.centroId);
}

export async function deleteMaterial(id: number, centroId?: number): Promise<boolean> {
  const [result] = centroId
    ? await pool.execute("DELETE FROM lexibridge_db.materiales_educativos WHERE id = ? AND centro_id = ?", [id, centroId])
    : await pool.execute("DELETE FROM lexibridge_db.materiales_educativos WHERE id = ?", [id]);
  return (result as ResultSetHeader).affectedRows > 0;
}

export async function createSigno(input: CreateSignoInput): Promise<Signo | null> {
  const [result] = await pool.execute(
    "INSERT INTO lexibridge_db.diccionario_signos (centro_id, palabra_clave, glosa_lse, categoria, configuracion_manual, ubicacion_espacial, movimiento, expresion_facial, url_foto, url_video) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    [
      input.centroId,
      input.palabraClave,
      input.glosaLse,
      input.categoria,
      input.configuracionManual,
      input.ubicacionEspacial,
      input.movimiento,
      input.expresionFacial,
      input.urlFoto || "",
      input.urlVideo || "",
    ],
  );
  const id = Number((result as ResultSetHeader).insertId);
  const urlFoto = input.urlFoto.trim() || `/api/sign-photo/${id}`;
  await pool.execute("UPDATE lexibridge_db.diccionario_signos SET url_foto = ? WHERE id = ?", [urlFoto, id]);
  return getSignoPorId(id);
}

export async function createSesion(input: CreateSesionInput): Promise<Sesion | null> {
  const [result] = await pool.execute(
    "INSERT INTO lexibridge_db.sesiones_accesibilidad (centro_id, usuario_id, material_id, modulo, motor_procesamiento, latencia_ms, tiempo_ahorrado_seg) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [
      input.centroId,
      input.usuarioId,
      input.materialId,
      input.modulo,
      input.motorProcesamiento,
      input.latenciaMs,
      input.tiempoAhorradoSeg,
    ],
  );
  const id = Number((result as ResultSetHeader).insertId);
  return getSesionPorId(id);
}
