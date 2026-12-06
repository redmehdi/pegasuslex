import type { APIRoute } from 'astro';
import { asLocale } from '../../../config/forms';
import { ROUTES, localePath, tn, type Locale } from '../../../i18n';
import { respond, serverFailure } from '../../../lib/server/forms';
import {
  check,
  createLawyer,
  createOpportunity,
  createOrg,
  formObject,
  lawyerSchema,
  oppSchema,
  orgSchema,
  respondToOpportunity,
  responseSchema,
} from '../../../lib/server/network';
import { clientIp, hashIp, rateLimited } from '../../../lib/server/security';

export const prerender = false;

const fail = (locale: Locale, kind: 'invalid' | 'rate' | 'error' | 'unavailable', errors?: Record<string, string>) => ({
  ok: false,
  status: { invalid: 422, rate: 429, error: 500, unavailable: 503 }[kind],
  message: tn(locale).messages[kind],
  errors,
  redirect: localePath(locale, ROUTES.formError),
});

export const POST: APIRoute = async ({ params, request, clientAddress }) => {
  const kind = params.form;
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return respond(request, fail('en', 'invalid'));
  }
  const locale = asLocale(form.get('locale'));
  const ui = tn(locale);
  const thanks = { ok: true, status: 200, message: ui.flow.checkEmail, redirect: localePath(locale, `${ROUTES.join}thanks/`) };

  // Honeypot: pretend success, store nothing.
  if (String(form.get('website') ?? '').trim()) return respond(request, thanks);

  const ipHash = hashIp(clientIp(request, clientAddress));
  if (rateLimited(`network:${kind}:${ipHash ?? 'anon'}`)) return respond(request, fail(locale, 'rate'));

  try {
    if (kind === 'organisation') {
      const { data, errors } = check(orgSchema, formObject(form), locale);
      if (!data) return respond(request, fail(locale, 'invalid', errors));
      await createOrg(data, locale, ipHash);
      return respond(request, thanks);
    }
    if (kind === 'lawyer') {
      const { data, errors } = check(lawyerSchema, formObject(form, ['practice_areas', 'modes', 'offers']), locale);
      if (!data) return respond(request, fail(locale, 'invalid', errors));
      await createLawyer(data, locale, ipHash);
      return respond(request, thanks);
    }
    if (kind === 'opportunity') {
      const { data, errors } = check(oppSchema, formObject(form), locale);
      if (!data) return respond(request, fail(locale, 'invalid', errors));
      await createOpportunity(data, locale, ipHash);
      return respond(request, thanks);
    }
    if (kind === 'respond') {
      const id = Number(form.get('opportunity'));
      const { data, errors } = check(responseSchema, formObject(form), locale);
      if (!data) return respond(request, fail(locale, 'invalid', errors));
      const sent = Number.isInteger(id) && (await respondToOpportunity(id, data, locale, ipHash));
      if (!sent) return respond(request, fail(locale, 'invalid', {}));
      return respond(request, {
        ok: true,
        status: 200,
        message: ui.flow.responseSent,
        redirect: localePath(locale, `${ROUTES.board}${id}/?sent=1`),
      });
    }
  } catch (err) {
    return respond(request, serverFailure(locale, err));
  }
  return new Response(null, { status: 404 });
};

export const ALL: APIRoute = () => new Response(null, { status: 405, headers: { allow: 'POST' } });
