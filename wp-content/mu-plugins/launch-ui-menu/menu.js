( function () {
	const mobile = matchMedia( '(max-width: 767px)' );
	const still = matchMedia( '(prefers-reduced-motion: reduce)' );
	const menus = [ ...document.querySelectorAll( '[id^="lui-menu"]' ) ].filter( ( m ) => m.children.length === 2 );
	const nav = document.getElementById( 'lui-nav' );
	const burger = document.getElementById( 'lui-burger' );

	// Opens or closes `panel` by toggling .is-open on `owner`. With `smooth` the height slides;
	// a click halfway through turns around from the current height.
	function toggle( owner, trigger, panel, open, smooth ) {
		if ( ( trigger.getAttribute( 'aria-expanded' ) === 'true' ) === open ) return;
		trigger.setAttribute( 'aria-expanded', String( open ) );

		const now = panel.lui ? getComputedStyle( panel ) : null;
		const from = now && { height: now.height, paddingTop: now.paddingTop, paddingBottom: now.paddingBottom, opacity: now.opacity };
		panel.lui?.cancel();
		panel.lui = null;

		if ( ! smooth || still.matches ) {
			owner.classList.toggle( 'is-open', open );
			return;
		}

		owner.classList.add( 'is-open' );
		const css = getComputedStyle( panel );
		const full = { height: panel.offsetHeight + 'px', paddingTop: css.paddingTop, paddingBottom: css.paddingBottom, opacity: 1 };
		const none = { height: '0px', paddingTop: '0px', paddingBottom: '0px', opacity: 0 };
		panel.style.overflow = 'hidden';
		const slide = panel.animate( [ from || ( open ? none : full ), open ? full : none ], {
			duration: open ? 380 : 280,
			easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
			fill: 'both',
		} );
		panel.lui = slide;
		slide.onfinish = () => {
			owner.classList.toggle( 'is-open', open );
			panel.style.overflow = '';
			panel.lui = null;
			slide.cancel();
		};
	}

	const setMenu = ( menu, open, smooth = mobile.matches ) => toggle( menu, menu.firstElementChild, menu.lastElementChild, open, smooth );
	const isOpen = ( menu ) => menu.firstElementChild.getAttribute( 'aria-expanded' ) === 'true';
	const closeMenus = ( except, smooth ) => menus.forEach( ( m ) => m !== except && setMenu( m, false, smooth ) );

	menus.forEach( ( menu ) => {
		const [ trigger, panel ] = menu.children;
		panel.id = panel.id || menu.id.replace( 'lui-menu', 'lui-panel' );
		trigger.setAttribute( 'role', 'button' );
		trigger.setAttribute( 'aria-controls', panel.id );
		trigger.setAttribute( 'aria-expanded', 'false' );

		trigger.addEventListener( 'click', ( e ) => {
			e.preventDefault();
			closeMenus( menu );
			setMenu( menu, ! isOpen( menu ) );
		} );

		menu.addEventListener( 'keydown', ( e ) => {
			const links = [ ...panel.querySelectorAll( 'a' ) ];
			const at = links.indexOf( document.activeElement );
			if ( e.key === 'Escape' && isOpen( menu ) ) {
				e.stopPropagation();
				setMenu( menu, false );
				trigger.focus();
			} else if ( e.key === ' ' && document.activeElement === trigger ) {
				e.preventDefault();
				trigger.click();
			} else if ( e.key === 'ArrowDown' || ( e.key === 'ArrowUp' && at > -1 ) ) {
				e.preventDefault();
				closeMenus( menu );
				setMenu( menu, true );
				( e.key === 'ArrowDown' ? links[ Math.min( at + 1, links.length - 1 ) ] : links[ at - 1 ] || trigger ).focus();
			}
		} );

		menu.addEventListener( 'focusout', ( e ) => ! mobile.matches && e.relatedTarget && ! menu.contains( e.relatedTarget ) && setMenu( menu, false ) );
	} );

	const setNav = ( open, smooth = true ) => {
		if ( ! nav || ! burger ) return;
		toggle( nav, burger, nav, open, smooth );
		burger.setAttribute( 'aria-label', open ? 'Close menu' : 'Open menu' );
	};

	if ( nav && burger ) {
		burger.setAttribute( 'role', 'button' );
		burger.setAttribute( 'tabindex', '0' );
		burger.setAttribute( 'aria-controls', nav.id );
		burger.setAttribute( 'aria-expanded', 'false' );
		burger.setAttribute( 'aria-label', 'Open menu' );
		burger.addEventListener( 'click', () => setNav( burger.getAttribute( 'aria-expanded' ) !== 'true' ) );
		burger.addEventListener( 'keydown', ( e ) => {
			if ( e.key === 'Enter' || e.key === ' ' ) {
				e.preventDefault();
				burger.click();
			}
		} );
	}

	document.addEventListener( 'keydown', ( e ) => {
		if ( e.key === 'Escape' && burger?.getAttribute( 'aria-expanded' ) === 'true' ) {
			setNav( false );
			burger.focus();
		}
	} );

	document.addEventListener( 'click', ( e ) => {
		const link = e.target.closest( '#lui-nav a' );
		const inNav = e.target.closest( '#lui-nav, #lui-burger' );
		if ( link ? ! link.hasAttribute( 'aria-expanded' ) : ! inNav ) {
			// A link was followed, or the click was outside the menu. On mobile the whole menu slides away as one.
			if ( mobile.matches ) setNav( false );
			else closeMenus();
		} else if ( ! mobile.matches && ! e.target.closest( '[id^="lui-menu"]' ) ) {
			closeMenus();
		}
	} );

	// Start clean when the screen crosses the breakpoint.
	mobile.addEventListener( 'change', () => {
		closeMenus( null, false );
		setNav( false, false );
	} );
} )();
