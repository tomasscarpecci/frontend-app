# FrontendApp

Frontend del Trabajo Práctico de Desarrollo de Software (UTN FRRo — Portal de Noticias Comparativo).

## Documentación
* **Documentación del frontend:** [docs/README.md](./docs/README.md)
* **Repositorio principal y propuesta:** [DSW-2024_COM305_SCARPECCI-VUELTA-AQUILANTE](https://github.com/tomasscarpecci/DSW-2024_COM305_SCARPECCI-VUELTA-AQUILANTE)
* **Backend:** [backend-app](https://github.com/tomasscarpecci/backend-app)

---

## Requisitos previos

Para ejecutar el frontend se necesita:

- Node.js 20 LTS y npm.
- Git.
- Un navegador web actualizado.
- Backend del proyecto instalado y ejecutándose
  para utilizar las funcionalidades conectadas a la API.

## Instalación

1. Clonar el repositorio:

```bash
git clone https://github.com/tomasscarpecci/frontend-app.git
cd frontend-app
```

2. Instalar las dependencias:

```bash
npm install
```

## Configuración del entorno

La aplicación utiliza archivos de configuración de Angular
ubicados en:

- `src/environments/environment.ts`
- `src/environments/environment.prod.ts`

La URL del backend se define mediante `apiUrl`.

Configuración local:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000'
};
```

Para utilizar otro servidor, modificar `apiUrl`
en el archivo correspondiente al entorno.

En producción debe configurarse la URL real
del backend antes de compilar.

## Ejecución en desarrollo

Ejecutar:

```bash
npm start
```

Angular iniciará el servidor de desarrollo.

Abrir en el navegador:

http://localhost:4200

La aplicación recarga automáticamente los cambios
realizados en el código fuente.

## Rutas disponibles

Actualmente, la aplicación dispone de estas rutas:

| Ruta | Funcionalidad |
|------|---------------|
| `/news` | Gestión de noticias |
| `/editorial` | Gestión de editoriales |
| `/newscategories` | Gestión de categorías |
| `/users` | Gestión de usuarios |

Estas pantallas forman parte de la implementación
inicial del proyecto.

La página de inicio y la navegación general
se incorporarán en historias posteriores.

## Compilación

Para generar una compilación de producción:

```bash
npm run build
```

Para compilar utilizando la configuración de desarrollo:

```bash
npx ng build --configuration development
```

Los archivos generados se almacenan en `dist/`.

## Pruebas unitarias

Ejecutar:

```bash
npm test
```

El proyecto utiliza Jasmine y Karma.

La actualización y validación de las pruebas
automatizadas forma parte de historias posteriores.

## Integración con el backend

Para utilizar las funcionalidades conectadas a MongoDB,
el backend debe estar ejecutándose.

Configuración local:

- Frontend: http://localhost:4200
- Backend: http://localhost:3000

Verificar que el backend responda correctamente en:

http://localhost:3000/health

Respuesta esperada:

```json
{
  "status": "ok"
}
```

El backend debe permitir solicitudes desde el origen
del frontend mediante la variable `CORS_ORIGIN`.

Consultar el README de `backend-app` para conocer
los pasos de instalación, configuración y ejecución
del servidor y la base de datos.

## Tecnologías utilizadas

- Angular 18
- TypeScript
- Angular Material
- RxJS
- HTML5
- CSS
- Jasmine
- Karma

## Estado del proyecto

El proyecto se encuentra en desarrollo.

Actualmente dispone de una base técnica Angular
con componentes standalone, configuración de entornos
y comunicación HTTP con el backend.

Las funcionalidades de comparación automática de noticias,
personalización, autenticación y diseño responsive completo
se incorporarán progresivamente según el Product Backlog.