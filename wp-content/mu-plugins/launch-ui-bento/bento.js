( function () {
	if ( matchMedia( '(prefers-reduced-motion: reduce)' ).matches ) return;

	const base = document.currentScript?.src || document.querySelector( 'script[src*="launch-ui-bento/bento.js"]' )?.src || '';
	const image = ( id ) => {
		const el = document.getElementById( id );
		return el && ( el.matches( 'img' ) ? el : el.querySelector( 'img' ) );
	};

	// Runs `change( visible )` and marks the card while it is on screen.
	const watch = ( el, change ) => {
		const card = el.closest( '.lui-tile' ) || el.parentElement;
		new IntersectionObserver( ( [ entry ] ) => {
			card.classList.toggle( 'lui-live', entry.isIntersecting );
			change?.( entry.isIntersecting );
		}, { threshold: 0.15 } ).observe( card );
	};

	// Puts `layer` exactly where the picture is, at every screen size: it shares the picture's Elementor classes.
	const overlay = ( img, layer ) => {
		layer.setAttribute( 'class', img.className + ' lui-anim' );
		layer.setAttribute( 'aria-hidden', 'true' );
		img.after( layer );
	};

	/* ---------- Globe: the wireframe of the design, drawn in 3D ---------- */
	function globe( img ) {
		const W = 460, H = 410, TURN = 60; // size of the picture; seconds per full turn
		const cx = 230.5, cy = 207.5, R = 176.5, STEP = Math.PI / 12, PHASE = 10 / 15 * STEP;
		const canvas = document.createElement( 'canvas' );
		const ctx = canvas.getContext( '2d' );
		const scale = Math.min( 2, Math.max( 1, devicePixelRatio || 1 ) );
		canvas.width = W * scale;
		canvas.height = H * scale;

		const orbits = new Image();
		orbits.src = new URL( 'orbits.svg', base ).href;

		// Axis through the pole, and two directions square to it. x right, y down, z towards the viewer.
		const a = [ 81 / 177, -80 / 177 ];
		a.push( Math.sqrt( 1 - a[ 0 ] ** 2 - a[ 1 ] ** 2 ) );
		const n = Math.hypot( a[ 0 ], a[ 1 ] );
		const u = [ -a[ 1 ] / n, a[ 0 ] / n, 0 ];
		const v = [ a[ 1 ] * u[ 2 ] - a[ 2 ] * u[ 1 ], a[ 2 ] * u[ 0 ] - a[ 0 ] * u[ 2 ], a[ 0 ] * u[ 1 ] - a[ 1 ] * u[ 0 ] ];
		const point = ( lat, lon ) => {
			const s = Math.sin( lat ), c = Math.cos( lat ), p = Math.cos( lon ) * s, q = Math.sin( lon ) * s;
			return [ 0, 1, 2 ].map( ( k ) => c * a[ k ] + p * u[ k ] + q * v[ k ] );
		};

		const edge = ( p, q ) => {
			ctx.moveTo( cx + R * p[ 0 ], cy + R * p[ 1 ] );
			ctx.lineTo( cx + R * q[ 0 ], cy + R * q[ 1 ] );
		};

		// A face looks at the viewer when its corners run clockwise on screen. It turns away at the moment it is seen
		// edge-on, so lines come and go without a jump.
		const faces = ( p, q, r, s ) => ( r[ 0 ] - p[ 0 ] ) * ( s[ 1 ] - q[ 1 ] ) - ( s[ 0 ] - q[ 0 ] ) * ( r[ 1 ] - p[ 1 ] ) > 0;

		const paint = ctx.createLinearGradient( 0, 31, 0, 384 );
		paint.addColorStop( 0, 'rgba(253,186,116,0.8)' );
		paint.addColorStop( 1, 'rgba(251,146,60,0)' );

		// The two orbits of the design. `seen` follows their own fade, so a light vanishes where the line does.
		const tracks = [
			{ x: 229.99, y: 206.99, rx: 118.7, ry: 243.3, rot: -45, from: [ 65.4, -181.4 ], to: [ -68.9, -119.9 ], time: 9, start: 0.2, seen: ( t ) => 1 - t },
			{ x: 237.91, y: 242.12, rx: 86.57, ry: 216.2, rot: -105, from: [ 81.5, -91.5 ], to: [ -54.9, -103.2 ], time: 13, start: 0.65, seen: ( t ) => ( t < 0.395 ? 1 - t * 2 : 0.21 * ( 1 - ( t - 0.395 ) / 0.605 ) ) },
		].map( ( o ) => {
			const c = Math.cos( o.rot * Math.PI / 180 ), s = Math.sin( o.rot * Math.PI / 180 );
			const d = [ o.to[ 0 ] - o.from[ 0 ], o.to[ 1 ] - o.from[ 1 ] ], dd = d[ 0 ] ** 2 + d[ 1 ] ** 2;
			o.at = ( angle ) => {
				const x = o.rx * Math.cos( angle ), y = o.ry * Math.sin( angle );
				const t = ( ( x - o.from[ 0 ] ) * d[ 0 ] + ( y - o.from[ 1 ] ) * d[ 1 ] ) / dd;
				return [ o.x + x * c - y * s, o.y + x * s + y * c, Math.max( 0, Math.min( 1, o.seen( Math.max( 0, Math.min( 1, t ) ) ) ) ) ];
			};
			return o;
		} );

		const light = ( o, now ) => {
			const head = ( now / o.time + o.start ) * Math.PI * 2, TAIL = 26;
			ctx.lineWidth = 2.4;
			for ( let i = TAIL; i > 0; i-- ) {
				const p = o.at( head - i * 0.022 ), q = o.at( head - ( i - 1 ) * 0.022 );
				ctx.strokeStyle = `rgba(253,186,116,${ q[ 2 ] * ( 1 - i / TAIL ) ** 1.5 })`;
				ctx.beginPath();
				ctx.moveTo( p[ 0 ], p[ 1 ] );
				ctx.lineTo( q[ 0 ], q[ 1 ] );
				ctx.stroke();
			}
			const [ x, y, seen ] = o.at( head );
			const halo = ctx.createRadialGradient( x, y, 0, x, y, 14 );
			halo.addColorStop( 0, `rgba(255,255,255,${ seen })` );
			halo.addColorStop( 0.16, `rgba(255,237,213,${ seen * 0.9 })` );
			halo.addColorStop( 0.3, `rgba(251,146,60,${ seen * 0.4 })` );
			halo.addColorStop( 1, 'rgba(251,146,60,0)' );
			ctx.fillStyle = halo;
			ctx.fillRect( x - 14, y - 14, 28, 28 );
		};

		const draw = ( now ) => {
			const spin = PHASE + now / TURN * Math.PI * 2;
			ctx.setTransform( scale, 0, 0, scale, 0, 0 );
			ctx.globalCompositeOperation = 'source-over';
			ctx.clearRect( 0, 0, W, H );
			ctx.lineCap = ctx.lineJoin = 'round';
			ctx.strokeStyle = '#000';

			const grid = [];
			for ( let i = 0; i <= 12; i++ ) grid.push( Array.from( { length: 25 }, ( _, j ) => point( i * STEP, j * STEP + spin ) ) );
			const front = [];
			for ( let i = 0; i < 12; i++ ) front.push( Array.from( { length: 24 }, ( _, j ) => faces( grid[ i ][ j ], grid[ i + 1 ][ j ], grid[ i + 1 ][ j + 1 ], grid[ i ][ j + 1 ] ) ) );
			ctx.lineWidth = 2;
			ctx.beginPath();
			for ( let i = 1; i < 12; i++ ) for ( let j = 0; j < 24; j++ ) if ( front[ i ][ j ] || front[ i - 1 ][ j ] ) edge( grid[ i ][ j ], grid[ i ][ j + 1 ] );
			ctx.stroke();
			ctx.lineWidth = 1;
			ctx.beginPath();
			for ( let i = 0; i < 12; i++ ) for ( let j = 0; j < 24; j++ ) if ( front[ i ][ j ] || front[ i ][ ( j + 23 ) % 24 ] ) edge( grid[ i ][ j ], grid[ i + 1 ][ j ] );
			ctx.stroke();

			ctx.globalCompositeOperation = 'source-in';
			ctx.fillStyle = paint;
			ctx.fillRect( 0, 0, W, H );
			ctx.globalCompositeOperation = 'source-over';
			ctx.drawImage( orbits, 0, 0, W, H );
			ctx.globalCompositeOperation = 'lighter';
			tracks.forEach( ( o ) => light( o, now ) );
		};

		orbits.onload = () => {
			overlay( img, canvas );
			img.style.visibility = 'hidden';
			let clock = 0, last = 0, frame = 0;
			const tick = ( t ) => {
				clock += Math.min( 0.1, last ? ( t - last ) / 1000 : 0 );
				last = t;
				draw( clock );
				frame = requestAnimationFrame( tick );
			};
			draw( 0 );
			watch( canvas, ( visible ) => {
				cancelAnimationFrame( frame );
				last = 0;
				if ( visible ) frame = requestAnimationFrame( tick );
			} );
		};
	}

	/* ---------- Rings around the logo ---------- */
	function ripple( img ) {
		const rings = Array.from( { length: 12 }, ( _, i ) => `<circle class="lui-ring" cx="178" cy="178" r="${ 89.5 + i * 8 }" style="--i:${ i };--peak:${ ( 1 - i / 13 ).toFixed( 2 ) }"/>` ).join( '' );
		const holder = document.createElement( 'div' );
		holder.innerHTML = `<svg viewBox="0 0 356 356" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="lui-disc-light"><stop stop-color="#fdba74" stop-opacity=".42"/><stop offset="1" stop-color="#fb923c" stop-opacity=".16"/></radialGradient></defs><circle class="lui-disc" cx="178" cy="178" r="82" fill="url(#lui-disc-light)"/>${ rings }</svg>`;
		const svg = holder.firstChild;
		overlay( img, svg );
		watch( svg );
	}

	/* ---------- Technology tiles: cut from the picture, so a new picture keeps working ---------- */
	function stack( img ) {
		const SIZE = 92, tiles = [ [ 110, 110 ], [ 218, 56 ], [ 326, 110 ], [ 434, 56 ], [ 218, 164 ] ];
		const layer = document.createElement( 'div' );
		tiles.forEach( ( [ x, y ], i ) => {
			const tile = document.createElement( 'div' );
			tile.className = 'lui-tile-cut';
			tile.style.cssText = `left:${ x }px;top:${ y }px;background-image:url("${ img.currentSrc || img.src }");background-position:-${ x }px -${ y }px;--i:${ i }`;
			layer.append( tile );
		} );
		overlay( img, layer );
		// Leave holes in the picture where the moving tiles are.
		const holes = tiles.map( ( [ x, y ] ) => `M${ x } ${ y }h${ SIZE }v${ SIZE }h-${ SIZE }z` ).join( '' );
		img.style.clipPath = `path(evenodd, "M0 0H544V312H0z${ holes }")`;
		watch( layer );
	}

	const when = ( id, run ) => {
		const img = image( id );
		if ( ! img ) return;
		// The pictures load lazily: start once the real file is there.
		if ( img.complete && img.naturalWidth ) run( img );
		else img.addEventListener( 'load', () => run( img ), { once: true } );
	};

	when( 'lui-globe', globe );
	when( 'lui-ripple', ripple );
	when( 'lui-stack', stack );

	const chat = document.getElementById( 'lui-chat' );
	if ( chat ) watch( chat );
} )();
