// The About page's photo (index.org): grows out of its place into a large view (zoom.ts).

import { mountZoom } from './zoom.ts';

export function mountProfileZoom(root: ParentNode) {
    const thumb = root.querySelector<HTMLButtonElement>('.profile-zoom:not([data-mounted])');
    if (!thumb) return;
    thumb.dataset.mounted = '1';
    const dialog = root.querySelector<HTMLDialogElement>('.photo-dialog')!;
    const big = dialog.querySelector('img')!;
    big.loading = 'eager'; // the same file as the photo's, already here
    mountZoom(thumb, thumb.querySelector('img')!, dialog, big);
}
