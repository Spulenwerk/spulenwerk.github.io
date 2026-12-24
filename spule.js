// Scrollen verbraucht die große Spule: von 1000 g oben bis leer am Ende.
const wurzel = document.documentElement, gramm = document.getElementById('gramm'), wort = document.querySelector('.waage small');
const NABE = 32, RAND = 91;
let geplant = false;
function stelle() {
	geplant = false;
	const weg = wurzel.scrollHeight - innerHeight, p = Math.min(1, Math.max(0, scrollY / Math.max(1, weg * 0.94))), rest = 1 - p;
	wurzel.style.setProperty('--d', `${Math.sqrt(NABE ** 2 + rest * (RAND ** 2 - NABE ** 2))}%`);
	wurzel.style.setProperty('--dreh', `${-scrollY / 6}deg`);
	wurzel.style.setProperty('--weg', p);
	gramm.textContent = Math.round(rest * 1000);
	wort.textContent = rest ? wort.dataset.noch : wort.dataset.leer;
}
const plane = () => { if (!geplant) { geplant = true; requestAnimationFrame(stelle); } };
addEventListener('scroll', plane, { passive: true });
addEventListener('resize', plane);
stelle();

for (const k of document.querySelectorAll('.wand button')) k.addEventListener('click', () => {
	document.querySelector('.wand [aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
	k.setAttribute('aria-pressed', 'true');
	wurzel.style.setProperty('--filament', k.dataset.f);
});
for (const k of document.querySelectorAll('.code button')) k.addEventListener('click', async () => {
	const vorher = k.textContent;
	try { await navigator.clipboard.writeText(k.parentElement.querySelector('code').textContent); k.textContent = k.dataset.kopiert; setTimeout(() => (k.textContent = vorher), 1800); } catch { /* dann eben von Hand markieren */ }
});
