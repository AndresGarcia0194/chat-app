# Chat Interface — Next.js 16 + shadcn/ui

Aplicación de chat construida con **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS**, **shadcn/ui** y **Server Actions**.

## Descripción
Interfaz de chat organizada en barra lateral, área de mensajes y formulario de envío. Incluye tres componentes reutilizables tipados (`ChatSidebar`, `MessageBubble` y `ChatInputForm`) y procesa el envío de mensajes mediante una Server Action (`sendMessageAction`).

## Caso de Uso
Base adaptable para asistentes de soporte, mesa de ayuda o consultas internas donde se requiera gestionar conversaciones, validar entradas en el servidor y mantener una interfaz accesible en escritorio y móvil.

## Cómo Ejecutarlo Localmente

1. Clonar el repositorio:
   ```bash
   git clone <URL_DEL_REPOSITORIO>
   cd chat-app