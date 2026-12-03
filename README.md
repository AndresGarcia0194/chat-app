# Asistente de Soporte Técnico con IA

Aplicación web de chat conversacional impulsada por inteligencia artificial, diseñada para asistir a usuarios y técnicos en el diagnóstico y resolución paso a paso de incidencias de software, redes y hardware.

## Enlace a la aplicación
- **Demo en vivo (Vercel):** [https://chat-app-omega-amber-76.vercel.app](https://chat-app-omega-amber-76.vercel.app)

## Caso de uso
El asistente actúa como un agente de soporte técnico de nivel 1 y 2. Permite describir fallos técnicos, interpretar códigos de error, guiar procedimientos de solución estructurados y mantener el contexto de la conversación para hacer seguimiento del diagnóstico. Incluye además una herramienta de diagnóstico en tiempo real (`verificarEstadoServicio`) mediante *Function Calling* que renderiza tarjetas visuales de estado, latencia, uptime y región de servicios directamente en el chat.

## Stack tecnológico
- **Framework:** Next.js 16 (App Router)
- **Lenguaje:** TypeScript
- **Estilos y UI:** Tailwind CSS v4 y shadcn/ui
- **Inteligencia Artificial:** Google Gemini API (`gemini-3.8-flash` con *Function Calling*)
- **Despliegue:** Vercel

## Instalación y ejecución local

1. **Clonar el repositorio:**
   ```bash
   git clone [https://github.com/AndresGarcia0194/chat-app.git](https://github.com/AndresGarcia0194/chat-app.git)
   cd chat-app
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno:**
   Crea un archivo `.env.local` en la raíz del proyecto y añade tu clave de API de Google Gemini:
   ```env
   GEMINI_API_KEY=tu_clave_de_api_aqui
   ```

4. **Iniciar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```
   Abre [http://localhost:3000](http://localhost:3000) en tu navegador.