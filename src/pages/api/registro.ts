import type { APIRoute } from 'astro';
import { MESSAGES, asLocale } from '../../config/forms';
import {
  failure,
  isBot,
  registrationSchema,
  respond,
  saveRegistration,
  serverFailure,
  subscribe,
  validate,
} from '../../lib/server/forms';
import { clientIp, hashIp, rateLimited } from '../../lib/server/security';

export const prerender = false;

export const POST: APIRoute = async ({ request, clientAddress }) => {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return respond(request, failure('es', 'invalid'));
  }
  const locale = asLocale(form.get('locale'));
  const success = {
    ok: true,
    status: 200,
    message: MESSAGES[locale].registrationOk,
    redirect: '/colabora/gracias/',
  };

  // Bot: respuesta de éxito aparente, sin guardar nada.
  if (isBot(form)) return respond(request, success);

  const ipHash = hashIp(clientIp(request, clientAddress));
  if (rateLimited(`registro:${ipHash ?? 'anon'}`)) return respond(request, failure(locale, 'rate'));

  const { data, errors } = validate(registrationSchema, form, locale);
  if (!data) return respond(request, failure(locale, 'invalid', errors));

  try {
    await saveRegistration(data, locale, ipHash);
    if (data.newsletter) await subscribe(data.email, data.name, locale, 'registro', ipHash);
  } catch (err) {
    return respond(request, serverFailure(locale, err));
  }
  return respond(request, success);
};

export const ALL: APIRoute = () => new Response(null, { status: 405, headers: { allow: 'POST' } });
