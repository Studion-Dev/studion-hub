import { getActionContext } from 'astro:actions';
import { defineMiddleware } from 'astro:middleware';
import { createSupabaseServerClient } from './lib/supabase';

const LOGIN_PATH = '/admin/login';

function normalizePath(pathname: string): string {
	if (pathname.length <= 1) {
		return pathname;
	}

	return pathname.replace(/\/+$/, '');
}

export const onRequest = defineMiddleware(async (context, next) => {
	const path = normalizePath(context.url.pathname);
	const isAdminPath = path === '/admin' || path.startsWith('/admin/');

	if (!isAdminPath) {
		return next();
	}

	const responseHeaders: Record<string, string> = {};
	const supabase = createSupabaseServerClient({
		cookies: context.cookies,
		request: context.request,
		onSetHeaders: (headers) => Object.assign(responseHeaders, headers),
	});

	const { data, error } = await supabase.auth.getUser();
	const user = error ? null : data.user;
	context.locals.user = user;

	const isLoginPage = path === LOGIN_PATH;

	if (!user && !isLoginPage) {
		const nextPath = `${path}${context.url.search}`;
		return context.redirect(`${LOGIN_PATH}?next=${encodeURIComponent(nextPath)}`);
	}

	if (user && isLoginPage) {
		return context.redirect('/admin');
	}

	const { action, setActionResult, serializeActionResult } = getActionContext(context);

	if (action?.calledFrom === 'form' && action.name === 'auth.logout') {
		const result = await action.handler();

		if (!result.error) {
			return context.redirect('/admin/login');
		}

		setActionResult(action.name, serializeActionResult(result));
	}

	const response = await next();

	if (Object.keys(responseHeaders).length === 0) {
		return response;
	}

	const headers = new Headers(response.headers);

	for (const [key, value] of Object.entries(responseHeaders)) {
		headers.set(key, value);
	}

	return new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers,
	});
});
