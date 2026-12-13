/**
 * The error body the backend sends. `error_type` and `details` appear only on
 * the refusals the client has to branch on; a 404 or a 422 carries neither.
 *
 * Every field is optional, `message` included: this describes a parsed response
 * body, and nothing about a failed request guarantees the shape of one.
 */
type ServerErrorResponse = {
	details?: Record<string, unknown>;
	error_type?: string;
	errors?: Record<string, string[]>;
	message?: string;
};

export { type ServerErrorResponse };
