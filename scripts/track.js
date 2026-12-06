(() => {
	const ENDPOINT = '/api/track';
	const MAX_PATH = 512;
	const MAX_REFERRER = 2048;
	const MAX_UTM = 200;

	function payloadContext() {
		const params = new URLSearchParams(window.location.search);
		const context = {
			path: window.location.pathname.slice(0, MAX_PATH),
		};

		if (document.referrer) {
			context.referrer = document.referrer.slice(0, MAX_REFERRER);
		}

		const utmSource = params.get('utm_source');
		const utmMedium = params.get('utm_medium');
		const utmCampaign = params.get('utm_campaign');

		if (utmSource) {
			context.utm_source = utmSource.slice(0, MAX_UTM);
		}

		if (utmMedium) {
			context.utm_medium = utmMedium.slice(0, MAX_UTM);
		}

		if (utmCampaign) {
			context.utm_campaign = utmCampaign.slice(0, MAX_UTM);
		}

		return context;
	}

	function send(body) {
		const blob = new Blob([JSON.stringify(body)], { type: 'application/json' });

		if (navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, blob)) {
			return;
		}

		fetch(ENDPOINT, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(body),
			keepalive: true,
		}).catch(() => {});
	}

	function sendEvent(name, meta) {
		send({
			name,
			...payloadContext(),
			meta: meta ?? {},
		});
	}

	function metaFromElement(element) {
		const meta = {};
		const dataset = element.dataset;

		if (dataset.lokasi) {
			meta.lokasi = dataset.lokasi;
		}

		if (dataset.paket) {
			meta.paket = dataset.paket;
		}

		if (dataset.harga) {
			const harga = Number.parseInt(dataset.harga, 10);

			if (Number.isFinite(harga)) {
				meta.harga = harga;
			}
		}

		if (dataset.niche) {
			meta.niche = dataset.niche;
		}

		if (dataset.proyek) {
			meta.proyek = dataset.proyek;
		}

		return meta;
	}

	function handleClick(event) {
		const target = event.target instanceof Element ? event.target.closest('[data-track]') : null;

		if (!target) {
			return;
		}

		const name = target.getAttribute('data-track');

		if (!name) {
			return;
		}

		sendEvent(name, metaFromElement(target));
	}

	function sendPageView() {
		sendEvent('page_view', {});
	}

	document.addEventListener('click', handleClick, { capture: true });

	if (document.readyState === 'complete') {
		sendPageView();
	} else {
		window.addEventListener('load', sendPageView, { once: true });
	}
})();
