/**
 * Opciones y textos compartidos por los formularios (cliente y servidor).
 */
export const PRIVACY_VERSION = '2026-12-05';

export const REGISTRATION_KINDS = [
  { value: 'testimonio', label: 'Compartir un testimonio' },
  { value: 'traduccion', label: 'Traducir' },
  { value: 'fuentes', label: 'Revisar fuentes y documentos' },
  { value: 'tecnologia', label: 'Construir tecnología' },
  { value: 'asociacion', label: 'Conectar una asociación' },
  { value: 'otro', label: 'Otra forma de colaborar' },
] as const;

export type FormLocale = 'es' | 'ary';

export const MESSAGES = {
  es: {
    invalid: 'Revisa los campos marcados.',
    rate: 'Has enviado varios formularios seguidos. Espera unos minutos e inténtalo de nuevo.',
    unavailable: 'El formulario no está disponible en este momento. Inténtalo más tarde.',
    error: 'No hemos podido guardar tu envío. Inténtalo de nuevo en unos minutos.',
    registrationOk:
      'Gracias. Hemos recibido tu registro y te escribiremos al correo que nos has dado.',
    newsletterCheckEmail:
      'Casi listo: te hemos enviado un correo para confirmar tu suscripción.',
    newsletterPending:
      'Hemos recibido tu suscripción. Antes de enviarte ningún boletín te pediremos que la confirmes por correo.',
    fields: {
      name: 'Escribe tu nombre (2 a 120 caracteres).',
      email: 'Escribe un correo electrónico válido.',
      kind: 'Elige cómo quieres colaborar.',
      message: 'Escribe un mensaje (de 10 a 4000 caracteres).',
      consent: 'Necesitamos tu consentimiento para guardar tus datos.',
      phone: 'Revisa el teléfono.',
      country: 'Máximo 80 caracteres.',
      city: 'Máximo 80 caracteres.',
      languages: 'Máximo 200 caracteres.',
    },
  },
  ary: {
    invalid: 'شوف الخانات اللي فيهم مشكل.',
    rate: 'صيفطتي بزاف ديال المرات. تسنّى شي دقايق وعاود.',
    unavailable: 'الاستمارة ماخدامةش دابا. عاود من بعد.',
    error: 'ما قدرناش نسجلو الطلب ديالك. عاود من بعد شي دقايق.',
    registrationOk: 'شكرا. توصلنا بالتسجيل ديالك وغادي نكتبو ليك فالإيميل.',
    newsletterCheckEmail: 'بقات غير خطوة: صيفطنا ليك إيميل باش تأكد الاشتراك ديالك.',
    newsletterPending:
      'توصلنا بالاشتراك ديالك. قبل ما نصيفطو ليك حتى نشرة، غادي نطلبو منك تأكدو فالإيميل.',
    fields: {
      name: 'كتب السمية ديالك.',
      email: 'كتب إيميل صحيح.',
      kind: 'ختار كيفاش بغيتي تعاون.',
      message: 'كتب رسالة (من 10 حتى 4000 حرف).',
      consent: 'خاصنا الموافقة ديالك باش نسجلو المعطيات ديالك.',
      phone: 'شوف رقم التيليفون.',
      country: 'ماشي كثر من 80 حرف.',
      city: 'ماشي كثر من 80 حرف.',
      languages: 'ماشي كثر من 200 حرف.',
    },
  },
} as const;

export const asLocale = (v: unknown): FormLocale => (v === 'ary' ? 'ary' : 'es');
