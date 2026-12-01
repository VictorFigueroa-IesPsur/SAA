-- Esquema relacional B2B y datos sintéticos para LexiBridge
CREATE DATABASE IF NOT EXISTS lexibridge_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE lexibridge_db;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS sesiones_accesibilidad;
DROP TABLE IF EXISTS diccionario_signos;
DROP TABLE IF EXISTS materiales_educativos;
DROP TABLE IF EXISTS usuarios;
DROP TABLE IF EXISTS centros_educativos;
SET FOREIGN_KEY_CHECKS = 1;

-- Instituciones educativas clientes (B2B)
CREATE TABLE centros_educativos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  tipo_centro ENUM('Colegio', 'Instituto', 'Formacion_Profesional', 'Universidad') NOT NULL,
  ciudad VARCHAR(100) NOT NULL,
  plan_licencia ENUM('Starter_Aula', 'Campus_Pro', 'Enterprise_Red') NOT NULL DEFAULT 'Campus_Pro',
  alumnos_activos INT NOT NULL DEFAULT 0,
  fecha_alta DATE NOT NULL,
  codigo_acceso VARCHAR(40) NOT NULL DEFAULT ''
) ENGINE=InnoDB;

-- Docentes, administradores y alumnado
CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  centro_id INT NOT NULL,
  nombre_completo VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  rol ENUM('admin_centro', 'docente', 'estudiante') NOT NULL,
  perfil_accesibilidad ENUM('ninguno', 'visual', 'auditiva', 'cognitiva', 'lengua_signos', 'multimodal') NOT NULL DEFAULT 'ninguno',
  preferencia_contraste BOOLEAN NOT NULL DEFAULT FALSE,
  escala_fuente TINYINT UNSIGNED NOT NULL DEFAULT 100,
  CONSTRAINT fk_usuarios_centro FOREIGN KEY (centro_id) REFERENCES centros_educativos(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Materiales educativos adaptados en los cuatro modos
CREATE TABLE materiales_educativos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  centro_id INT NOT NULL,
  autor_id INT NOT NULL,
  asignatura VARCHAR(100) NOT NULL,
  titulo VARCHAR(180) NOT NULL,
  contenido_original TEXT NOT NULL,
  version_lectura_facil TEXT NOT NULL,
  pasos_cognitivos JSON NOT NULL,
  descripcion_visual_audio TEXT NOT NULL,
  transcripcion_clase TEXT NOT NULL,
  glosas_lse JSON NOT NULL,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_materiales_centro FOREIGN KEY (centro_id) REFERENCES centros_educativos(id) ON DELETE CASCADE,
  CONSTRAINT fk_materiales_autor FOREIGN KEY (autor_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Diccionario de glosas en Lengua de Signos Española (LSE)
CREATE TABLE diccionario_signos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  centro_id INT NULL,
  palabra_clave VARCHAR(80) NOT NULL,
  glosa_lse VARCHAR(80) NOT NULL,
  categoria VARCHAR(60) NOT NULL,
  configuracion_manual VARCHAR(120) NOT NULL,
  ubicacion_espacial VARCHAR(120) NOT NULL,
  movimiento VARCHAR(150) NOT NULL,
  expresion_facial VARCHAR(100) NOT NULL,
  url_foto VARCHAR(500) NOT NULL DEFAULT '',
  url_video VARCHAR(500) NOT NULL DEFAULT ''
) ENGINE=InnoDB;

-- Registro de sesiones y métricas de impacto inclusivo B2B
CREATE TABLE sesiones_accesibilidad (
  id INT AUTO_INCREMENT PRIMARY KEY,
  centro_id INT NOT NULL,
  usuario_id INT NOT NULL,
  material_id INT NULL,
  modulo ENUM('visual', 'auditivo', 'cognitivo', 'signos_a_voz', 'voz_a_signos') NOT NULL,
  motor_procesamiento VARCHAR(60) NOT NULL,
  latencia_ms INT NOT NULL,
  tiempo_ahorrado_seg INT NOT NULL,
  fecha_sesion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_sesiones_centro FOREIGN KEY (centro_id) REFERENCES centros_educativos(id) ON DELETE CASCADE,
  CONSTRAINT fk_sesiones_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  CONSTRAINT fk_sesiones_material FOREIGN KEY (material_id) REFERENCES materiales_educativos(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Datos sintéticos iniciales
INSERT INTO centros_educativos (nombre, tipo_centro, ciudad, plan_licencia, alumnos_activos, fecha_alta, codigo_acceso) VALUES
('IES Ciudad Jardín', 'Formacion_Profesional', 'Sevilla', 'Campus_Pro', 640, '2026-09-01', 'CIUDAD2026'),
('Universidad Pablo de Olavide - Escuela Politécnica', 'Universidad', 'Sevilla', 'Enterprise_Red', 1850, '2026-09-10', 'UPO2026'),
('Colegio San Francisco de Paula', 'Colegio', 'Sevilla', 'Campus_Pro', 420, '2026-09-15', 'SFPAULA2026'),
('IES Nervión', 'Instituto', 'Sevilla', 'Starter_Aula', 310, '2026-10-02', 'NERVION2026');

INSERT INTO usuarios (centro_id, nombre_completo, email, rol, perfil_accesibilidad, preferencia_contraste, escala_fuente) VALUES
-- IES Ciudad Jardín (centro 1)
(1, 'Elena Morales Vázquez', 'emorales@iesciudadjardin.edu.es', 'docente', 'ninguno', FALSE, 100),
(1, 'Raúl Sánchez Ortega', 'rsanchez@iesciudadjardin.edu.es', 'docente', 'ninguno', FALSE, 100),
(1, 'Patricia León García', 'pleon@iesciudadjardin.edu.es', 'admin_centro', 'ninguno', FALSE, 100),
(1, 'Carlos Mendoza Ruiz', 'cmendoza@iesciudadjardin.edu.es', 'estudiante', 'auditiva', FALSE, 110),
(1, 'Lucía Fernández Gómez', 'lfernandez@iesciudadjardin.edu.es', 'estudiante', 'visual', TRUE, 135),
(1, 'Javier Navarro Pérez', 'jnavarro@iesciudadjardin.edu.es', 'estudiante', 'cognitiva', FALSE, 120),
(1, 'Noa Martín Ríos', 'nmartin@iesciudadjardin.edu.es', 'estudiante', 'lengua_signos', FALSE, 110),
(1, 'Daniel Romero Cruz', 'dromero@iesciudadjardin.edu.es', 'estudiante', 'multimodal', FALSE, 115),
(1, 'Irene Cabrera Soto', 'icabrera@iesciudadjardin.edu.es', 'estudiante', 'ninguno', FALSE, 100),
-- Universidad Pablo de Olavide (centro 2)
(2, 'Dr. Alberto Serrano Ortiz', 'aserrano@upo.es', 'admin_centro', 'ninguno', FALSE, 100),
(2, 'Dra. Carmen Vidal Ruiz', 'cvidal@upo.es', 'docente', 'ninguno', FALSE, 100),
(2, 'Prof. Miguel Herrera Luna', 'mherrera@upo.es', 'docente', 'ninguno', FALSE, 100),
(2, 'Marta Domínguez Lara', 'mdominguez@upo.es', 'estudiante', 'lengua_signos', FALSE, 110),
(2, 'Ana Beltrán Prieto', 'abeltran@upo.es', 'estudiante', 'visual', TRUE, 130),
(2, 'Pablo Iglesias Marín', 'piglesias@upo.es', 'estudiante', 'cognitiva', FALSE, 120),
(2, 'Sofía Reyes Campos', 'sreyes@upo.es', 'estudiante', 'auditiva', FALSE, 110),
(2, 'Hugo Medina Torres', 'hmedina@upo.es', 'estudiante', 'ninguno', FALSE, 100),
-- Colegio San Francisco de Paula (centro 3)
(3, 'María José Gallardo Peña', 'mjgallardo@sfpaula.es', 'admin_centro', 'ninguno', FALSE, 100),
(3, 'Antonio Ruiz Delgado', 'aruiz@sfpaula.es', 'docente', 'ninguno', FALSE, 100),
(3, 'Laura Vega Molina', 'lvega@sfpaula.es', 'docente', 'ninguno', FALSE, 100),
(3, 'Claudia Santos Gil', 'csantos@sfpaula.es', 'estudiante', 'visual', TRUE, 125),
(3, 'Mario Castillo León', 'mcastillo@sfpaula.es', 'estudiante', 'auditiva', FALSE, 110),
(3, 'Paula Ortiz Ramos', 'portiz@sfpaula.es', 'estudiante', 'cognitiva', FALSE, 115),
(3, 'Alejandro Díaz Vera', 'adiaz@sfpaula.es', 'estudiante', 'ninguno', FALSE, 100),
-- IES Nervión (centro 4)
(4, 'Francisco Javier Mora Gil', 'fjmora@iesnervion.es', 'admin_centro', 'ninguno', FALSE, 100),
(4, 'Beatriz Suárez Pardo', 'bsuarez@iesnervion.es', 'docente', 'ninguno', FALSE, 100),
(4, 'Rocío Campos Nieto', 'rcampos@iesnervion.es', 'docente', 'ninguno', FALSE, 100),
(4, 'Nicolás Vargas Peña', 'nvargas@iesnervion.es', 'estudiante', 'visual', TRUE, 130),
(4, 'Elena Rubio Marín', 'erubio@iesnervion.es', 'estudiante', 'lengua_signos', FALSE, 110),
(4, 'Sergio Lozano Cruz', 'slozano@iesnervion.es', 'estudiante', 'cognitiva', FALSE, 120),
(4, 'Valeria Pascual Gil', 'vpascual@iesnervion.es', 'estudiante', 'ninguno', FALSE, 100);

INSERT INTO materiales_educativos (
  centro_id, autor_id, asignatura, titulo, contenido_original,
  version_lectura_facil, pasos_cognitivos, descripcion_visual_audio,
  transcripcion_clase, glosas_lse
) VALUES
(
  1, 1, 'Sistemas Informáticos y Redes',
  'Arquitectura de Redes Segmentadas con VLANs y Firewall',
  'La segmentación mediante redes de área local virtuales (VLAN IEEE 802.1Q) permite aislar dominios de difusión en conmutadores de capa 2, reduciendo la superficie de ataque lateral y obligando a que el tráfico inter-VLAN atraviese un cortafuegos perimetral.',
  'Una VLAN divide una red grande en varias redes pequeñas y seguras. Así, los ordenadores de administración no se mezclan con los ordenadores de los alumnos. Un cortafuegos vigila los datos que pasan de una red a otra.',
  JSON_ARRAY(
    'Paso 1: Separar los equipos por grupos de trabajo usando etiquetas VLAN.',
    'Paso 2: Configurar el switch para que cada grupo tenga su propio canal privado.',
    'Paso 3: Activar el firewall para revisar y autorizar el paso de datos entre grupos.'
  ),
  'Diagrama de topología en estrella: En el centro aparece un cortafuegos OPNsense conectado a un switch gestionable. Del switch salen tres ramas diferenciadas por colores: azul para Administración, verde para Aulas y naranja para Servidores.',
  '[00:00] Bienvenidos a la sesión de redes. Hoy veremos cómo aislar el tráfico de aula mediante VLANs 802.1Q y filtrar paquetes en el firewall perimetral.',
  JSON_ARRAY('HOY', 'NOSOTROS', 'APRENDER', 'RED', 'DIVIDIR', 'SEGURIDAD', 'CORTAFUEGOS', 'PROTEGER')
),
(
  2, 11, 'Inteligencia Artificial Aplicada',
  'Funcionamiento de la Atención en Modelos Transformer',
  'El mecanismo de autoatención escalada por producto punto calcula pesos de relevancia entre todos los tokens de una secuencia de entrada mediante matrices Query, Key y Value, permitiendo capturar dependencias a larga distancia en paralelo.',
  'Un modelo Transformer lee todas las palabras de una frase al mismo tiempo. Para entender el significado, calcula qué palabras tienen más relación entre sí, como unir un sujeto con su verbo aunque estén lejos.',
  JSON_ARRAY(
    'Paso 1: Convertir cada palabra de la frase en una lista de números llamada vector.',
    'Paso 2: Comparar cada palabra con todas las demás para medir su relación.',
    'Paso 3: Dar más importancia a las palabras clave para generar la respuesta final.'
  ),
  'Gráfico matricial de calor (heatmap): Muestra las palabras de una oración en ambos ejes. Las celdas más brillantes conectan los pronombres con los sustantivos a los que hacen referencia.',
  '[00:00] En esta clase analizamos por qué los Transformers superan a las redes recurrentes gracias al cálculo paralelo de atención.',
  JSON_ARRAY('INTELIGENCIA-ARTIFICIAL', 'LEER', 'PALABRA', 'TODAS', 'JUNTAS', 'RELACIONAR', 'ENTENDER', 'FRASE')
),
(
  3, 19, 'Lengua y Comunicación',
  'Cómo hacer un resumen claro',
  'Un resumen es un texto breve que recoge las ideas principales de un contenido más largo, eliminando detalles secundarios y manteniendo la información esencial con palabras propias.',
  'Un resumen cuenta lo más importante de un texto. Usa pocas palabras. No copia todo. Explica solo las ideas principales.',
  JSON_ARRAY(
    'Paso 1: Lee el texto completo con calma.',
    'Paso 2: Subraya las ideas más importantes.',
    'Paso 3: Escribe esas ideas con tus propias palabras.'
  ),
  'Esquema con tres cajas: leer, subrayar y escribir. Flechas muestran el orden de los pasos.',
  '[00:00] Hoy vamos a aprender a hacer un resumen. Primero leemos, luego subrayamos y al final escribimos lo importante.',
  JSON_ARRAY('HOY', 'APRENDER', 'RESUMEN', 'LEER', 'ESCRIBIR', 'IMPORTANTE')
),
(
  4, 26, 'Tecnología y Digitalización',
  'Qué es la ciberseguridad',
  'La ciberseguridad comprende el conjunto de prácticas, tecnologías y procesos diseñados para proteger sistemas, redes y datos frente a ataques digitales, accesos no autorizados y daños.',
  'La ciberseguridad protege ordenadores y datos. Evita que personas no autorizadas entren. También ayuda a evitar daños y robos de información.',
  JSON_ARRAY(
    'Paso 1: Usar contraseñas seguras y diferentes.',
    'Paso 2: No abrir enlaces sospechosos.',
    'Paso 3: Actualizar los dispositivos y programas.'
  ),
  'Ilustración de un escudo protegiendo un ordenador portátil, con iconos de candado, contraseña y actualización.',
  '[00:00] La ciberseguridad es como un escudo digital. Nos ayuda a proteger nuestros datos y dispositivos.',
  JSON_ARRAY('SEGURIDAD', 'PROTEGER', 'ORDENADOR', 'DATOS', 'CONTRASEÑA')
);

INSERT INTO diccionario_signos (
  centro_id, palabra_clave, glosa_lse, categoria,
  configuracion_manual, ubicacion_espacial, movimiento, expresion_facial, url_foto, url_video
) VALUES
(NULL, 'hola', 'HOLA', 'Saludos', 'Mano abierta plana con dedos juntos', 'Lateral derecho de la frente', 'Desplazamiento corto hacia afuera', 'Sonrisa abierta y contacto visual', '/api/sign-photo/1', 'https://www.spreadthesign.com/es.es/word/1774/hola/'),
(NULL, 'gracias', 'GRACIAS', 'Cortesía', 'Mano plana con dedos extendidos', 'Barbilla', 'Movimiento suave hacia adelante y abajo', 'Expresión amable y asentimiento leve', '/api/sign-photo/2', 'https://www.spreadthesign.com/es.es/word/2899/gracias/'),
(NULL, 'aprender', 'APRENDER', 'Educación', 'Mano en pinza abierta cerrándose', 'Frente lateral', 'Aproximación de los dedos hacia la sien', 'Atención e interés', '/api/sign-photo/3', 'https://www.spreadthesign.com/es.es/word/688/aprender/'),
(NULL, 'adios', 'ADIOS', 'Saludos', 'Mano abierta con palma hacia fuera', 'Espacio neutro, a un lado de la cabeza', 'Movimiento lateral de la mano', 'Expresión cordial', '/api/sign-photo/4', 'https://www.spreadthesign.com/es.es/word/2914/adios/'),
(NULL, 'por favor', 'POR-FAVOR', 'Cortesía', 'Mano plana sobre el pecho', 'Centro del pecho', 'Movimiento circular suave sobre el pecho', 'Expresión amable', '/api/sign-photo/5', 'https://www.spreadthesign.com/es.es/word/2901/por-favor/'),
(NULL, 'si', 'SI', 'Básico', 'Puño cerrado', 'Espacio neutro a la altura de la cabeza', 'Movimiento de asentimiento hacia abajo', 'Afirmación con la cabeza', '/api/sign-photo/6', 'https://www.spreadthesign.com/es.es/word/3167/si/'),
(NULL, 'no', 'NO', 'Básico', 'Índice y pulgar extendidos cerrándose', 'Espacio neutro frente a la cara', 'Cierre de dedos como pinza', 'Negación leve', '/api/sign-photo/7', 'https://www.spreadthesign.com/es.es/word/3174/no/'),
(NULL, 'ayuda', 'AYUDA', 'Apoyo', 'Puño cerrado sobre palma abierta', 'Espacio neutro frente al pecho', 'Ambas manos se elevan juntas', 'Expresión de solicitud', '/api/sign-photo/8', 'https://www.spreadthesign.com/es.es/word/3198/ayuda/'),
(NULL, 'casa', 'CASA', 'Lugares', 'Manos en forma de tejado', 'Espacio neutro frente a la cabeza', 'Puntas de dedos se tocan formando triángulo', 'Neutra', '/api/sign-photo/9', 'https://www.spreadthesign.com/es.es/word/2500/casa/'),
(NULL, 'escuela', 'ESCUELA', 'Educación', 'Manos planas aplaudiendo dos veces', 'Espacio neutro frente al cuerpo', 'Dos golpes suaves de palma sobre palma', 'Atenta', '/api/sign-photo/10', 'https://www.spreadthesign.com/es.es/word/2833/escuela/'),
(NULL, 'estudiar', 'ESTUDIAR', 'Educación', 'Mano abierta mirando el papel', 'Delante de la cara', 'Dedos miran hacia la palma opuesta', 'Concentración', '/api/sign-photo/11', 'https://www.spreadthesign.com/es.es/word/688/estudiar/'),
(NULL, 'libro', 'LIBRO', 'Educación', 'Manos juntas abriéndose', 'Espacio neutro frente al cuerpo', 'Apertura como abrir un libro', 'Neutra', '/api/sign-photo/12', 'https://www.spreadthesign.com/es.es/word/2018/libro/'),
(NULL, 'profesor', 'PROFESOR', 'Educación', 'Manos en pinza a los lados de la cabeza', 'Lados de la frente', 'Movimiento hacia adelante desde la sien', 'Seria y clara', '/api/sign-photo/13', 'https://www.spreadthesign.com/es.es/word/2141/profesor/'),
(NULL, 'alumno', 'ALUMNO', 'Educación', 'Mano tomando desde arriba hacia abajo', 'Frente al cuerpo', 'Movimiento de tomar y bajar', 'Neutra', '/api/sign-photo/14', 'https://www.spreadthesign.com/es.es/word/4576/alumno/'),
(1, 'red', 'RED-CONEXION', 'Informática', 'Índices y pulgares entrelazados en malla', 'Espacio neutro frente al pecho', 'Desplazamiento horizontal alterno', 'Neutra explicativa', '/api/sign-photo/15', 'https://www.spreadthesign.com/es.es/word/11549/red/'),
(1, 'seguridad', 'PROTEGER-SEGURIDAD', 'Informática', 'Antebrazos cruzados con puños cerrados', 'Delante del torso', 'Presión firme hacia el centro', 'Firmeza y tranquilidad', '/api/sign-photo/16', 'https://www.spreadthesign.com/es.es/word/3196/seguridad/'),
(2, 'inteligencia artificial', 'IA-CEREBRO-MAQUINA', 'Tecnología', 'Índice tocando sien seguido de manos en garra', 'Sien derecha y espacio frontal', 'Toque breve y oscilación alterna', 'Concentración', '/api/sign-photo/17', 'https://www.spreadthesign.com/es.es/word/628494/inteligencia+artificial/');

INSERT INTO sesiones_accesibilidad (
  centro_id, usuario_id, material_id, modulo, motor_procesamiento, latencia_ms, tiempo_ahorrado_seg
) VALUES
(1, 3, 1, 'visual', 'msedge-tts', 120, 480),
(1, 2, 1, 'auditivo', 'groq-whisper', 900, 600),
(1, 4, 1, 'cognitivo', 'motor-lectura-facil', 15, 540),
(1, 5, 1, 'voz_a_signos', 'conversor-glosas-lse', 10, 300),
(1, 7, 1, 'signos_a_voz', 'groq-whisper-tiempo-real', 850, 420),
(2, 13, 2, 'signos_a_voz', 'groq-whisper', 780, 420),
(2, 14, 2, 'visual', 'msedge-tts', 140, 360),
(2, 15, 2, 'cognitivo', 'motor-lectura-facil', 18, 510),
(3, 21, 3, 'visual', 'msedge-tts', 110, 300),
(3, 23, 3, 'cognitivo', 'motor-lectura-facil', 20, 450),
(4, 28, 4, 'visual', 'msedge-tts', 130, 320),
(4, 30, 4, 'cognitivo', 'motor-lectura-facil', 16, 390);
