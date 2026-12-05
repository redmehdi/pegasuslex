import type { APIRoute } from 'astro';
import { MESSAGES, asLocale } from '../../config/forms';
import {
  failure,
  isBot,
  newsletterSchema,
  respond,
  serverFailure,
  subscribe,
  validate,
} from '../../lib/server/forms';
import { mailEnabled } from '../../lib/server/mail';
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
  const source = String(form.get('source') ?? 'web').slice(0, 32);
  const okPage = locale === 'ary' ? '/darija/newsletter/shukran/' : '/newsletter/gracias/';
  const message = (mailed: boolean) =>
    mailed ? MESSAGES[locale].newsletterCheckEmail : MESSAGES[locale].newsletterPending;

  if (isBot(form)) {
    return respond(request, { ok: true, status: 200, message: message(mailEnabled()), redirect: okPage });
  }

  const ipHash = hashIp(clientIp(request, clientAddress));
  if (rateLimited(`newsletter:${ipHash ?? 'anon'}`)) return respond(request, failure(locale, 'rate'));

  const { data, errors } = validate(newsletterSchema, form, locale);
  if (!data) return respond(request, failure(locale, 'invalid', errors));

  try {
    const { mailed } = await subscribe(data.email, data.name, locale, source, ipHash);
    return respond(request, { ok: true, status: 200, message: message(mailed), redirect: okPage });
  } catch (err) {
    return respond(request, serverFailure(locale, err));
  }
};

export const ALL: APIRoute = () => new Response(null, { status: 405, headers: { allow: 'POST' } });
