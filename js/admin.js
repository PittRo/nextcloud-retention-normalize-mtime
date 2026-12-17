(function() {
	'use strict';

	function initialize() {
		const button = document.getElementById('retention-save-settings');
		const msg = document.getElementById('retention-settings-msg');
		if (!button || !msg) {
			return;
		}

		button.addEventListener('click', async function() {
			button.disabled = true;
			msg.textContent = 'Saving...';
			msg.classList.remove('success', 'error');

			async function saveSetting(key, value) {
				const response = await fetch(OC.generateUrl('/apps/retention-normalize-mtime/settings'), {
					method: 'POST',
					credentials: 'same-origin',
					headers: { requesttoken: OC.requestToken },
					body: new URLSearchParams({ key, value }),
				});
				if (!response.ok) {
					throw new Error('HTTP ' + response.status);
				}
				const result = await response.json();
				if (result.status !== 'success') {
					throw new Error(result.message || 'Saving failed');
				}
			}

			try {
				await saveSetting('limit_to_group', document.getElementById('limit-to-group').value);
				await saveSetting('limit_to_prefix', document.getElementById('limit-to-prefix').value);
				msg.textContent = 'Settings saved successfully';
				msg.classList.add('success');
			} catch (error) {
				msg.textContent = 'Error saving settings: ' + error.message;
				msg.classList.add('error');
			} finally {
				button.disabled = false;
			}
		});
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', initialize, { once: true });
	} else {
		initialize();
	}
})();
