( function () {
	// Without this script the forms still work; it adds the eye button and stops double sending.
	document.querySelectorAll( '.lui-eye' ).forEach( ( eye ) => {
		const input = eye.parentElement.querySelector( 'input' );
		eye.hidden = false;
		eye.addEventListener( 'click', () => {
			const show = input.type === 'password';
			input.type = show ? 'text' : 'password';
			eye.setAttribute( 'aria-pressed', show );
			eye.setAttribute( 'aria-label', show ? 'Hide password' : 'Show password' );
		} );
	} );

	document.querySelectorAll( 'form.lui-account' ).forEach( ( form ) => {
		const button = form.querySelector( '.lui-submit' );
		const label = button.textContent;
		form.addEventListener( 'submit', ( event ) => {
			if ( button.getAttribute( 'aria-disabled' ) === 'true' ) return event.preventDefault();
			button.setAttribute( 'aria-disabled', 'true' );
			button.textContent = 'One moment…';
		} );
		// Coming back with the browser's back button: the form must be usable again.
		addEventListener( 'pageshow', () => {
			button.removeAttribute( 'aria-disabled' );
			button.textContent = label;
		} );
		form.querySelector( '[aria-invalid="true"]' )?.focus();
	} );
} )();
