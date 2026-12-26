// Kind words (index.org): the recommendations as a row of cards, one in view. After Featured reads on
// americanpaperbacks.com (../merecatholicity.com, press/america/src/carousel.ts). The row
// scrolls and snaps, so a finger swipes it without this script, which adds:
//   - the arrows, the dots, the arrow keys, and dragging with a mouse
//   - a ring: past the last card comes the first. Two copies stand at either end, and a row at
//     rest on a copy jumps, unseen, to the card it stands for
//   - the quotation writing itself out, word by word, each time its card comes in. The first
//     waits until the reader has scrolled to it
//   - a slow turn, started then too, each card up for as long as it takes to read. It runs only
//     while the cards are on screen, waits while a pointer moves over them or the keyboard is in
//     them, and ends for good once the reader turns a card
// Under prefers-reduced-motion the words are simply there, and nothing turns by itself.

export function mountWords(root: ParentNode) {
    const words = root.querySelector<HTMLElement>('.words:not([data-mounted])');
    if (!words) return;
    words.dataset.mounted = '1';
    const row = words.querySelector<HTMLElement>('.words-row')!;
    const cards = [...row.children] as HTMLElement[];
    const n = cards.length;
    if (n < 2) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Each word of a quotation in its own span, for site.css to bring in one after another.
    if (!still) for (const card of cards) {
        const texts = document.createTreeWalker(card.querySelector('blockquote')!, NodeFilter.SHOW_TEXT);
        const found: Text[] = [];
        while (texts.nextNode()) found.push(texts.currentNode as Text);
        let count = 0;
        for (const text of found) {
            text.replaceWith(...text.data.split(/(\s+)/).filter(Boolean).map(part => {
                if (!part.trim()) return part;
                const word = document.createElement('span');
                word.className = 'word';
                word.style.setProperty('--i', String(count++));
                word.textContent = part;
                return word;
            }));
        }
    }

    const copy = (card: HTMLElement) => {
        const c = card.cloneNode(true) as HTMLElement;
        c.ariaHidden = 'true';
        return c;
    };
    const before = cards.slice(-2).map(copy);
    const after = cards.slice(0, 2).map(copy);
    const ring = [...before, ...cards, ...after];
    row.prepend(...before);
    row.append(...after);
    const real = (slot: number) => (slot - 2 + n) % n;
    const width = () => ring[1].offsetLeft - ring[0].offsetLeft || 1;
    const slotNow = () => Math.round(row.scrollLeft / width());
    const jump = (slot: number) => row.scrollTo({ left: slot * width(), behavior: 'instant' });
    const glide = (slot: number) => row.scrollTo({
        left: Math.max(0, Math.min(ring.length - 1, slot)) * width(), behavior: still ? 'instant' : 'smooth',
    });

    const dots = cards.map((card, i) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.ariaLabel = `${card.querySelector('b')!.textContent}, ${i + 1} of ${n}`;
        dot.onclick = () => { used(); settle(); glide(i + 2); };
        return dot;
    });
    words.querySelector('.words-dots')!.replaceChildren(...dots);

    // The slow turn. Nothing is said, and no time runs, before the cards are first on screen.
    let at = -1;
    let started = still;
    let over = still; // no more turning
    let onScreen = false;
    let focused = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const wait = () => {
        clearTimeout(timer);
        if (over || focused || !onScreen) return;
        const length = cards[at].textContent!.trim().split(/\s+/).length;
        timer = setTimeout(() => {
            if (!row.isConnected) return;
            if (document.hidden) wait();
            else step(1);
        }, 3000 + 280 * length);
    };
    const used = () => { over = true; clearTimeout(timer); };
    const say = () => {
        if (started) ring.forEach((card, slot) => { if (real(slot) === at) card.classList.add('said'); });
    };
    new IntersectionObserver(([e]) => {
        onScreen = e.isIntersecting;
        if (onScreen) { started = true; say(); }
        wait();
    }, { threshold: .6 }).observe(row);
    words.addEventListener('pointermove', wait);
    words.addEventListener('focusin', () => { focused = true; wait(); });
    words.addEventListener('focusout', () => { focused = false; wait(); });

    const mark = (i: number) => {
        if (i === at) return;
        at = i;
        ring.forEach((card, slot) => { card.inert = real(slot) !== i; });
        dots.forEach((dot, k) => dot.toggleAttribute('aria-current', k === i));
        say();
        wait();
    };

    // A mouse's drag, and whether a finger is down: the row never jumps under either.
    let drag: { x: number; left: number; time: number; moved: boolean } | undefined;
    let touching = false;
    const settle = () => {
        if (touching || drag) return;
        const slot = slotNow();
        if (Math.abs(row.scrollLeft - slot * width()) > 2) return; // mid-glide
        if (slot < 2) jump(slot + n);
        else if (slot > n + 1) jump(slot - n);
        // The cards out of view take their words back, to write them again next time.
        ring.forEach((card, k) => { if (real(k) !== real(slot)) card.classList.remove('said'); });
    };
    const step = (by: number) => { settle(); glide(slotNow() + by); };

    row.addEventListener('scroll', () => mark(real(slotNow())), { passive: true });
    row.addEventListener('scrollend', settle);
    new ResizeObserver(() => { if (!drag && !touching) jump(at + 2); }).observe(row);
    row.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) used(); }, { passive: true });
    row.addEventListener('touchstart', () => { used(); settle(); touching = true; }, { passive: true });
    for (const end of ['touchend', 'touchcancel']) row.addEventListener(end, () => { touching = false; }, { passive: true });
    row.addEventListener('keydown', e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        used();
        step(e.key === 'ArrowRight' ? 1 : -1);
    });
    words.querySelector<HTMLElement>('.words-back')!.onclick = () => { used(); step(-1); };
    words.querySelector<HTMLElement>('.words-next')!.onclick = () => { used(); step(1); };

    // A mouse drags the row.
    row.addEventListener('pointerdown', e => {
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        settle();
        drag = { x: e.clientX, left: row.scrollLeft, time: e.timeStamp, moved: false };
        row.setPointerCapture(e.pointerId);
    });
    row.addEventListener('pointermove', e => {
        if (!drag) return;
        const by = e.clientX - drag.x;
        if (!drag.moved && Math.abs(by) < 6) return;
        drag.moved = true;
        used();
        row.classList.add('dragging');
        row.scrollLeft = drag.left - by;
    });
    const release = (e: PointerEvent) => {
        if (!drag) return;
        const { x, left, time, moved } = drag;
        drag = undefined;
        const by = e.clientX - x;
        if (!moved) return;
        const far = Math.abs(by) > width() / 5 || (Math.abs(by) > 40 && e.timeStamp - time < 300);
        glide(Math.round(left / width()) + (far ? -Math.sign(by) : 0));
        // Snapping comes back after the glide, or it would pull the row to the nearest card.
        setTimeout(() => { row.classList.remove('dragging'); settle(); }, still ? 0 : 500);
    };
    row.addEventListener('pointerup', release);
    row.addEventListener('pointercancel', release);

    words.classList.add('live');
    mark(0);
    jump(2);
}
