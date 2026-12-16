( function () {
	const box = document.getElementById( 'lui-rise' );
	if ( ! box || matchMedia( '(prefers-reduced-motion: reduce)' ).matches ) return;

	box.classList.add( 'lui-below' );
	const picture = box.querySelector( 'img' );

	// The picture loads lazily, so wait for it: otherwise the planet would pop in halfway up.
	const ready = () => ( picture?.decode ? picture.decode().catch( () => {} ) : Promise.resolve() );

	const watcher = new IntersectionObserver( ( [ entry ] ) => {
		if ( ! entry.isIntersecting ) return;
		watcher.disconnect();
		ready().then( () => {
			box.classList.add( 'lui-risen' );
			box.offsetHeight; // apply the transition before the start position is lifted
			box.classList.remove( 'lui-below' );
		} );
	}, { threshold: 0.4 } );
	watcher.observe( box );
} )();
