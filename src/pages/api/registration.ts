import type { APIRoute } from 'astro';
import { asLocale } from '../../config/forms';
import { ROUTES, localePath, t } from '../../i18n';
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
    return respond(request, failure('en', 'invalid'));
  }
  const locale = asLocale(form.get('locale'));
  const success = {
    ok: true,
    status: 200,
    message: t(locale).messages.registrationOk,
    redirect: localePath(locale, ROUTES.participateThanks),
  };

  // Bot: apparent success, nothing stored.
  if (isBot(form)) return respond(request, success);

  const ipHash = hashIp(clientIp(request, clientAddress));
  if (rateLimited(`registration:${ipHash ?? 'anon'}`)) return respond(request, failure(locale, 'rate'));

  const { data, errors } = validate(registrationSchema, form, locale);
  if (!data) return respond(request, failure(locale, 'invalid', errors));

  try {
    await saveRegistration(data, locale, ipHash);
  } catch (err) {
    return respond(request, serverFailure(locale, err));
  }

  // The registration is durable. A newsletter failure must not prompt a duplicate submission.
  if (data.newsletter) {
    try {
      await subscribe(data.email, data.name, locale, 'registration', ipHash);
    } catch (err) {
      const code = err instanceof Error && 'code' in err ? err.code : undefined;
      console.error('[registration] newsletter opt-in failed:', code ?? 'unknown error');
    }
  }

  return respond(request, success);
};

export const ALL: APIRoute = () => new Response(null, { status: 405, headers: { allow: 'POST' } });
