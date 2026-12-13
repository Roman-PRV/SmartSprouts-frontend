const auth = {
	consent: {
		label:
			"Confirmo que tengo 18 años o más y que soy el padre, la madre o el tutor legal del niño; acepto los <0>Términos de Servicio</0> y he leído la <1>Política de Privacidad</1>",
	},
	consentGate: {
		button: "Continuar",
		decline: "Rechazar",
		declineError: "No se pudo guardar tu respuesta. Por favor, inténtalo de nuevo.",
		description:
			"Necesitamos tu confirmación antes de continuar: según nuestros registros, aún no has aceptado la versión vigente de nuestros documentos legales.",
		error: "No se pudo guardar tu confirmación. Por favor, inténtalo de nuevo.",
		restricted: {
			description:
				"Rechazaste los Términos de Servicio y la Política de Privacidad vigentes, por lo que no se pueden jugar niveles. Tu cuenta y tu progreso se conservan: acéptalos abajo cuando quieras y podrás volver a jugar.",
			export:
				"Para obtener una copia de tus datos, contáctanos como se describe en la Política de Privacidad. También puedes eliminar tu cuenta a continuación.",
			signedInAs: "Sesión iniciada como {{name}} ({{email}})",
			title: "El Juego Está en Pausa",
		},
		title: "Un Paso Más",
	},
	googleCallback: {
		errors: {
			authFailed: "No se pudo iniciar sesión con Google. Inténtalo de nuevo.",
			invalidAccount: "Tu cuenta de Google no contiene la información requerida.",
			invalidState: "Tu sesión de inicio de sesión ha caducado. Inténtalo de nuevo.",
		},
		loading: "Completando el inicio de sesión…",
	},
	login: {
		button: "Iniciar Sesión",
		fields: {
			email: {
				label: "Correo electrónico",
				placeholder: "your@email.com",
			},
			password: {
				label: "Contraseña",
				placeholder: "Ingresa tu contraseña",
			},
		},
		footerLinkText: "Registrarse",
		footerText: "¿No tienes una cuenta?",
		googleButton: "Iniciar sesión con Google",
		googleErrors: {
			redirectFailed: "No se pudo iniciar el inicio de sesión con Google. Inténtalo de nuevo.",
		},
		orDivider: "o",
		subtitle: "Inicia sesión para continuar",
		title: "Bienvenido de nuevo",
	},
	register: {
		button: "Registrarse",
		fields: {
			confirmPassword: {
				label: "Confirmar contraseña",
				placeholder: "Confirma tu contraseña",
			},
			email: {
				label: "Correo electrónico",
				placeholder: "your@email.com",
			},
			name: {
				label: "Nombre",
				placeholder: "Tu nombre",
			},
			password: {
				label: "Contraseña",
				placeholder: "Ingresa tu contraseña",
			},
		},
		footerLinkText: "Iniciar sesión",
		footerText: "¿Ya tienes una cuenta?",
		subtitle: "Regístrate para comenzar",
		title: "Crear cuenta",
	},
	sessionExpired: "Tu sesión ha expirado. Por favor, inicia sesión de nuevo.",
};

export { auth };
