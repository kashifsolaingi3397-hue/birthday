const welcomeScreen = document.querySelector('#welcome-screen');
const enterButton = document.querySelector('#enter-button');
const mainContent = document.querySelector('#main-content');
const birthdayScreen = document.querySelector('#birthday-screen');
const birthdayForm = document.querySelector('#birthday-form');
const birthdayInput = document.querySelector('#birthday-date');
const birthdayError = document.querySelector('#birthday-error');
const audio = document.querySelector('#birthday-audio');
const musicButton = document.querySelector('#music-button');
const musicIcon = document.querySelector('#music-icon');
const musicStatus = document.querySelector('#music-status');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let birthdayCompleted = false;
let birthdayMonth = 11;
let birthdayDay = 1;

function birthdayDigits() {
	return (birthdayInput?.value || '').replace(/\D/g, '').slice(0, 8);
}

function formatBirthday(digits) {
	if (digits.length <= 2) return digits;
	if (digits.length <= 4) return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
	return `${digits.slice(0, 2)} / ${digits.slice(2, 4)} / ${digits.slice(4)}`;
}

function setBirthday(digits) {
	if (!birthdayInput) return;
	birthdayInput.value = formatBirthday(digits);
	birthdayError.hidden = true;
}

document.querySelectorAll('#birthday-keypad [data-key]').forEach((keyButton) => {
	keyButton.addEventListener('click', () => {
		const digits = birthdayDigits();
		const key = keyButton.dataset.key;
		if (key === 'clear') setBirthday('');
		else if (key === 'back') setBirthday(digits.slice(0, -1));
		else if (digits.length < 8) setBirthday(digits + key);
	});
});

birthdayForm?.addEventListener('submit', (event) => {
	event.preventDefault();
	const digits = birthdayDigits();
	if (digits.length !== 8) {
		birthdayError.hidden = false;
		return;
	}

	const day = Number(digits.slice(0, 2));
	const month = Number(digits.slice(2, 4));
	const year = Number(digits.slice(4, 8));
	const selected = new Date(year, month - 1, day);
	const isValid = selected.getFullYear() === year
		&& selected.getMonth() === month - 1
		&& selected.getDate() === day
		&& selected <= new Date();
	if (!isValid) {
		birthdayError.hidden = false;
		return;
	}

	birthdayCompleted = true;
	birthdayMonth = month - 1;
	birthdayDay = day;
	birthdayError.hidden = true;

	const heroDate = document.querySelector('.hero .eyebrow');
	if (heroDate) {
		heroDate.innerHTML = `<span class="eyebrow-star"><i class="fa-solid fa-star"></i></span> ${selected.toLocaleDateString(undefined, { month: 'long', day: 'numeric' })} <span class="eyebrow-star"><i class="fa-solid fa-sparkles"></i></span>`;
	}

	birthdayScreen.classList.add('is-leaving');
	window.setTimeout(() => birthdayScreen.setAttribute('hidden', ''), 700);
	welcomeScreen.hidden = false;
	welcomeScreen.classList.remove('is-leaving');
	welcomeScreen.setAttribute('tabindex', '-1');
	welcomeScreen.focus({ preventScroll: true });
	updateCountdown();
	celebrate(28);
});

function updateMusicState(isPlaying) {
	if (!musicButton || !musicIcon) return;
	musicButton.setAttribute('aria-pressed', String(isPlaying));
	musicButton.setAttribute('aria-label', isPlaying ? 'Pause background music' : 'Play background music');
	musicIcon.className = isPlaying ? 'fa-solid fa-pause' : 'fa-solid fa-play';
}

function playMusic() {
	if (!audio) return;
	audio.play().then(() => {
		updateMusicState(true);
		if (musicStatus) musicStatus.textContent = 'Playing softly in the background.';
	}).catch(() => {
		updateMusicState(false);
		if (musicStatus) musicStatus.textContent = 'Add assets/music/birthday-music.mp3 to hear our song.';
	});
}

if (audio) {
	audio.addEventListener('play', () => updateMusicState(true));
	audio.addEventListener('pause', () => updateMusicState(false));
	audio.addEventListener('error', () => {
		updateMusicState(false);
		if (musicStatus) musicStatus.textContent = 'Add assets/music/birthday-music.mp3 to hear our song.';
	});
}

enterButton?.addEventListener('click', () => {
	if (!birthdayCompleted) {
		welcomeScreen.classList.add('is-leaving');
		window.setTimeout(() => {
			if (welcomeScreen.classList.contains('is-leaving') && !birthdayCompleted) {
				welcomeScreen.setAttribute('hidden', '');
			}
		}, 950);
		birthdayScreen.hidden = false;
		birthdayScreen.classList.remove('is-leaving');
		birthdayScreen.setAttribute('tabindex', '-1');
		birthdayScreen.focus({ preventScroll: true });
		return;
	}

	mainContent.inert = false;
	mainContent.removeAttribute('aria-hidden');
	welcomeScreen.classList.add('is-leaving');
	window.setTimeout(() => welcomeScreen.setAttribute('hidden', ''), 950);
	playMusic();
	document.querySelector('#home').setAttribute('tabindex', '-1');
	document.querySelector('#home').focus({ preventScroll: true });
});

function openStoryStep(nextId) {
	const nextSection = document.querySelector(`#${nextId}`);
	if (!nextSection) return;

	document.querySelectorAll('.story-step:not([hidden])').forEach((section) => {
		if (section !== nextSection) section.setAttribute('hidden', '');
	});

	nextSection.removeAttribute('hidden');
	window.history.replaceState(null, '', `#${nextId}`);
	window.setTimeout(() => {
		nextSection.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'start' });
		const heading = nextSection.querySelector('h1, h2');
		if (heading) {
			heading.setAttribute('tabindex', '-1');
			heading.focus({ preventScroll: true });
		}
		if (nextId === 'memories') {
			window.scrollTo({ top: nextSection.offsetTop - 12, behavior: reducedMotion ? 'instant' : 'smooth' });
		} else {
			nextSection.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'start' });
		}
	}, 30);
}

document.querySelectorAll('.step-button').forEach((button) => {
	button.addEventListener('click', (event) => {
		event.preventDefault();
		openStoryStep(button.dataset.next);
	});
});

musicButton?.addEventListener('click', () => {
	if (!audio) return;
	if (audio.paused) playMusic();
	else audio.pause();
});

function updateCountdown() {
	const now = new Date();
	let birthday = new Date(now.getFullYear(), birthdayMonth, birthdayDay, 0, 0, 0, 0);
	const isToday = now.getMonth() === birthdayMonth && now.getDate() === birthdayDay;
	if (!isToday && birthday.getTime() <= now.getTime()) {
		birthday = new Date(now.getFullYear() + 1, birthdayMonth, birthdayDay, 0, 0, 0, 0);
	}
	const message = document.querySelector('#countdown-message');
	const countdown = document.querySelector('.countdown');

	if (now >= birthday) {
		document.querySelector('#days').textContent = '00';
		document.querySelector('#hours').textContent = '00';
		document.querySelector('#minutes').textContent = '00';
		document.querySelector('#seconds').textContent = '00';
		message.textContent = now.toDateString() === birthday.toDateString()
			? 'Today is your day, Ayesha. Let the birthday magic begin!'
			: 'Your birthday magic is here, Ayesha. May the celebration stay in your heart all year.';
		countdown.setAttribute('aria-label', 'Happy birthday, Ayesha!');
		return;
	}

	const remaining = birthday.getTime() - now.getTime();
	document.querySelector('#days').textContent = String(Math.floor(remaining / 86400000)).padStart(2, '0');
	document.querySelector('#hours').textContent = String(Math.floor((remaining / 3600000) % 24)).padStart(2, '0');
	document.querySelector('#minutes').textContent = String(Math.floor((remaining / 60000) % 60)).padStart(2, '0');
	document.querySelector('#seconds').textContent = String(Math.floor((remaining / 1000) % 60)).padStart(2, '0');
}

updateCountdown();
window.setInterval(updateCountdown, 1000);

const giftButton = document.querySelector('#gift-button');
const giftBox = document.querySelector('#gift-box');
const giftMessage = document.querySelector('#gift-message');
giftButton.addEventListener('click', () => {
	const isOpen = giftButton.getAttribute('aria-expanded') === 'true';
	giftButton.setAttribute('aria-expanded', String(!isOpen));
	giftButton.innerHTML = isOpen
		? 'Open Your Special Gift <i class="fa-solid fa-gift" aria-hidden="true"></i>'
		: 'Close Your Special Gift <i class="fa-solid fa-heart" aria-hidden="true"></i>';
	giftBox.classList.toggle('is-open', !isOpen);
	giftMessage.hidden = isOpen;
	if (!isOpen) celebrate(32);
});

const letterButton = document.querySelector('#letter-button');
const letterContent = document.querySelector('#letter-content');
const envelope = document.querySelector('#envelope');
letterButton.addEventListener('click', () => {
	const isOpen = letterButton.getAttribute('aria-expanded') === 'true';
	letterButton.setAttribute('aria-expanded', String(!isOpen));
	letterButton.innerHTML = isOpen
		? 'Read My Love Letter <i class="fa-solid fa-envelope-open" aria-hidden="true"></i>'
		: 'Fold My Love Letter <i class="fa-solid fa-heart" aria-hidden="true"></i>';
	envelope.classList.toggle('is-open', !isOpen);
	letterContent.hidden = isOpen;
	envelope.setAttribute('aria-label', isOpen ? 'Closed love letter envelope' : 'Open love letter envelope');
	if (!isOpen) {
		celebrate(22);
		window.setTimeout(() => envelope.classList.add('letter-revealed'), 180);
	} else {
		envelope.classList.remove('letter-revealed');
	}
});

const blowButton = document.querySelector('#blow-button');
const cakeScene = document.querySelector('#cake-scene');
const wishMessage = document.querySelector('#wish-message');
blowButton.addEventListener('click', () => {
	const alreadyBlown = cakeScene.classList.contains('blown');
	cakeScene.classList.toggle('blown', !alreadyBlown);
	blowButton.setAttribute('aria-pressed', String(!alreadyBlown));
	wishMessage.hidden = alreadyBlown;
	blowButton.innerHTML = alreadyBlown
		? 'Blow the Candles <i class="fa-solid fa-fire-flame-curved" aria-hidden="true"></i>'
		: 'Light the Candles Again <i class="fa-solid fa-sparkles" aria-hidden="true"></i>';
	if (!alreadyBlown) celebrate(45);
});

function celebrate(amount) {
	if (reducedMotion) return;
	const colors = ['#d98fae', '#bea8d1', '#e4c47f', '#fff8fb', '#bf7d9e', '#c4b8db'];
	const fragment = document.createDocumentFragment();
	for (let index = 0; index < amount; index += 1) {
		const piece = document.createElement('span');
		piece.className = 'confetti';
		piece.style.setProperty('--start-x', `${42 + Math.random() * 16}%`);
		piece.style.setProperty('--start-y', `${32 + Math.random() * 18}%`);
		piece.style.setProperty('--size', `${5 + Math.random() * 6}px`);
		piece.style.setProperty('--drift', `${Math.random() * 240 - 120}px`);
		piece.style.setProperty('--spin', `${Math.random() * 700 - 350}deg`);
		piece.style.setProperty('--duration', `${1.6 + Math.random() * 1.6}s`);
		piece.style.setProperty('--confetti-color', colors[Math.floor(Math.random() * colors.length)]);
		fragment.append(piece);
	}
	const effectsLayer = document.querySelector('#effects-layer');
	effectsLayer.append(fragment);
	window.setTimeout(() => effectsLayer.replaceChildren(), 3600);
}

const replayButton = document.querySelector('#replay-button');
replayButton?.addEventListener('click', () => {
	document.querySelectorAll('.story-step').forEach((section) => {
		if (section.id !== 'home') section.setAttribute('hidden', '');
	});
	const home = document.querySelector('#home');
	home.removeAttribute('hidden');
	window.history.replaceState(null, '', '#home');
	window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' });
	if (audio.error) {
		musicStatus.textContent = 'Add assets/music/birthday-music.mp3 to hear our song.';
	}
	celebrate(55);
});

const revealElements = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !reducedMotion) {
	const revealObserver = new IntersectionObserver((entries, observer) => {
		entries.forEach((entry) => {
			if (entry.isIntersecting) {
				entry.target.classList.add('is-visible');
				observer.unobserve(entry.target);
			}
		});
	}, { threshold: 0.12 });
	revealElements.forEach((element) => revealObserver.observe(element));
} else {
	revealElements.forEach((element) => element.classList.add('is-visible'));
}

// Romantic Memories lightbox
const memoryLightbox = document.querySelector('#memory-lightbox');
const memoryLightboxImage = document.querySelector('#memory-lightbox-image');
const memoryLightboxCaption = document.querySelector('#memory-lightbox-caption');
const memoryCloseButton = document.querySelector('.memory-lightbox-close');
const memoryPrevButton = document.querySelector('.memory-lightbox-prev');
const memoryNextButton = document.querySelector('.memory-lightbox-next');
const memoryCards = Array.from(document.querySelectorAll('.memory-polaroid'));
const memoryPhotos = [
	{ src: 'assets/images/thum1.jpg', caption: 'Forever us ♡', alt: 'Our most precious memory together' },
	{ src: 'assets/images/thum4.png', caption: 'You & me', alt: 'A beautiful memory together' },
	{ src: 'assets/images/thum5.png', caption: 'My favorite smile', alt: 'A special moment together' },
	{ src: 'assets/images/thum3.jpg', caption: 'Always this happy', alt: 'A cherished moment with Ayesha' },
	{ src: 'assets/images/thum2.png', caption: 'One more memory', alt: 'A precious memory we share' }
];
let memoryIndex = 0;
let lastMemoryCard = null;
let touchStartX = 0;

function showMemory(index) {
	memoryIndex = (index + memoryPhotos.length) % memoryPhotos.length;
	const photo = memoryPhotos[memoryIndex];
	memoryLightboxImage.src = photo.src;
	memoryLightboxImage.alt = photo.alt;
	memoryLightboxCaption.textContent = photo.caption;
}

function openMemory(index, trigger) {
	lastMemoryCard = trigger;
	showMemory(index);
	memoryLightbox.hidden = false;
	memoryLightbox.classList.remove('is-opening');
	void memoryLightbox.offsetWidth;
	memoryLightbox.classList.add('is-opening');
	document.body.style.overflow = 'hidden';
	memoryCloseButton.focus();
}

function closeMemory() {
	memoryLightbox.hidden = true;
	document.body.style.overflow = '';
	if (lastMemoryCard) lastMemoryCard.focus();
}

memoryCards.forEach((card) => {
	card.addEventListener('click', () => openMemory(Number(card.dataset.memoryIndex), card));
});
memoryCloseButton?.addEventListener('click', closeMemory);
memoryPrevButton?.addEventListener('click', () => showMemory(memoryIndex - 1));
memoryNextButton?.addEventListener('click', () => showMemory(memoryIndex + 1));
memoryLightbox?.addEventListener('click', (event) => {
	if (event.target === memoryLightbox) closeMemory();
});
memoryLightbox?.addEventListener('touchstart', (event) => {
	touchStartX = event.changedTouches[0].clientX;
}, { passive: true });
memoryLightbox?.addEventListener('touchend', (event) => {
	const distance = event.changedTouches[0].clientX - touchStartX;
	if (Math.abs(distance) > 45) showMemory(memoryIndex + (distance < 0 ? 1 : -1));
}, { passive: true });
document.addEventListener('keydown', (event) => {
	if (memoryLightbox.hidden) return;
	if (event.key === 'Escape') closeMemory();
	if (event.key === 'ArrowLeft') showMemory(memoryIndex - 1);
	if (event.key === 'ArrowRight') showMemory(memoryIndex + 1);
});
