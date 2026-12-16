( function () {
	const root = document.documentElement;
	if ( ! root.classList.contains( 'lui-wait' ) ) return; // less motion wanted, or an old browser

	const TIME = 900;     // milliseconds per block
	const DISTANCE = 36;  // pixels a block travels upward
	const STAGGER = 90;   // milliseconds between blocks that appear together
	const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';

	// The large hero picture: a fast start reads as a jump at that size, so it glides in slowly and evenly.
	const PICTURE = { time: 1800, distance: 44, ease: 'cubic-bezier(0.33, 0, 0.2, 1)' };

	// Cards appear one by one, a heading group line by line, anything else as a whole.
	const split = ( block ) => {
		if ( block.id === 'lui-rise' ) return []; // the planet has its own entrance
		const cards = block.querySelectorAll( '.lui-tile, .lui-plan' );
		if ( cards.length ) return [ ...cards ];
		const textOnly = block.children.length > 1 && ! block.id && block.querySelector( 'h1, h2' ) && ! block.querySelector( 'img' );
		return textOnly ? [ ...block.children ] : [ block ];
	};

	const footer = document.querySelector( 'footer' );
	const blocks = [ ...document.querySelectorAll( '.lui-container > *' ) ].flatMap( split );
	const late = footer ? [ ...footer.children ].flatMap( ( el ) => ( el.children.length > 1 ? [ ...el.children ] : [ el ] ) ) : [];

	const show = ( el, delay, y, time = TIME, easing = EASE ) => {
		el.classList.remove( 'lui-unseen' );
		// Only the start is given: the end is the block's own style, and nothing stays behind afterwards.
		el.animate( { opacity: [ 0 ], transform: [ `translateY(${ y }px)` ], offset: [ 0 ] }, { duration: time, delay, easing, fill: 'backwards' } );
	};

	const observe = ( list, margin ) => {
		const watcher = new IntersectionObserver( ( entries ) => {
			let order = 0;
			entries.forEach( ( { target, isIntersecting, boundingClientRect } ) => {
				if ( ! isIntersecting ) return;
				watcher.unobserve( target );
				// Coming from above (after a menu jump) a block only fades: moving up would go against the scroll.
				show( target, order++ * STAGGER, boundingClientRect.top < 0 ? 0 : DISTANCE );
			} );
		}, { rootMargin: margin } );
		list.forEach( ( el ) => watcher.observe( el ) );
	};

	[ ...blocks, ...late ].forEach( ( el ) => el.classList.add( 'lui-unseen' ) );

	// Start once the font is there, so the headline does not change shape while it moves.
	const font = Promise.race( [ document.fonts?.ready, new Promise( ( r ) => setTimeout( r, 700 ) ) ] );
	font.then( () => {
		const header = document.getElementById( 'top' );
		root.classList.remove( 'lui-wait' );
		if ( header ) show( header, 0, -14 );
		// The whole hero plays when the page opens, also the part below the edge of a short screen.
		const hero = document.querySelector( 'h1' )?.closest( 'section' );
		blocks.filter( ( el ) => hero?.contains( el ) ).forEach( ( el, i ) => {
			const picture = el.querySelector( 'img' );
			if ( ! picture ) return show( el, i * STAGGER, DISTANCE );
			// Wait until the picture can be painted, so it does not pop in halfway.
			const start = performance.now() + i * STAGGER;
			Promise.race( [ picture.decode().catch( () => {} ), new Promise( ( r ) => setTimeout( r, 2500 ) ) ] ).then( () => {
				show( el, Math.max( 0, start - performance.now() ), PICTURE.distance, PICTURE.time, PICTURE.ease );
			} );
		} );

		observe( blocks.filter( ( el ) => ! hero?.contains( el ) ), '0px 0px -8% 0px' );
		observe( late, '0px' ); // the end of the page cannot scroll any higher
	} );
} )();
