( function () {
	const SPEED = 40; // pixels per second

	function clone( node ) {
		const copy = node.cloneNode( true );
		copy.removeAttribute( 'id' );
		copy.querySelectorAll( '[id]' ).forEach( ( el ) => el.removeAttribute( 'id' ) );
		return copy;
	}

	function setup( row ) {
		const items = [ ...row.children ];
		if ( ! items.length ) return;

		row.style.setProperty( '--lui-marquee-gap', getComputedStyle( row ).columnGap );
		const track = document.createElement( 'div' );
		track.className = 'lui-marquee__track';
		track.append( ...items );
		row.append( track );
		row.classList.add( 'lui-marquee' );

		let lastWidth = 0;
		const fill = () => {
			const width = row.clientWidth;
			if ( ! width || width === lastWidth ) return;
			lastWidth = width;

			// The gap can differ per breakpoint, so read it from the untouched Elementor style.
			row.classList.remove( 'lui-marquee' );
			row.style.setProperty( '--lui-marquee-gap', getComputedStyle( row ).columnGap );
			row.classList.add( 'lui-marquee' );

			const trackWidth = track.offsetWidth;
			if ( ! trackWidth ) return;
			row.style.setProperty( '--lui-marquee-time', ( trackWidth / SPEED ).toFixed( 2 ) + 's' );

			// Enough identical tracks to cover the row while the first one scrolls away.
			const needed = Math.ceil( width / trackWidth ) + 1;
			while ( row.children.length < needed ) {
				const copy = clone( track );
				copy.setAttribute( 'aria-hidden', 'true' );
				copy.inert = true;
				row.append( copy );
			}
			while ( row.children.length > needed ) row.lastElementChild.remove();

			// Keep every track in step after copies were added.
			row.getAnimations?.( { subtree: true } ).forEach( ( a ) => { a.startTime = 0; } );
		};

		fill();
		new ResizeObserver( fill ).observe( row );
		document.fonts?.ready.then( () => { lastWidth = 0; fill(); } );
	}

	document.querySelectorAll( '[id^="lui-marquee"]' ).forEach( setup );
} )();
