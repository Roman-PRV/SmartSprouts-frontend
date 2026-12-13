import { describe, expect, it, vi } from "vitest";

import { DataStatus, ServerErrorType } from "~/libs/enums/enums";
import { HTTPCode, HTTPError } from "~/libs/modules/http/http";
import { StorageKey } from "~/libs/modules/storage/storage";
import { type AsyncThunkConfig } from "~/libs/types/async-thunk-config.type";
import { type ThunkErrorPayload } from "~/libs/types/types";
import { actions, getAuthenticatedUser, login, loginWithGoogle, logout, register } from "~/modules/auth/auth";
import {
	acceptConsents,
	consentRequired,
	declineConsents,
	fetchGoogleRedirectUrl,
} from "~/modules/auth/slices/actions";
import { reducer } from "~/modules/auth/slices/auth.slice";

type ThunkDispatch = AsyncThunkConfig["dispatch"];
type ThunkExtra = AsyncThunkConfig["extra"];
type ThunkGetState = () => AsyncThunkConfig["state"];

const mockDispatch = vi.fn() as unknown as ThunkDispatch;
const mockGetState = vi.fn() as unknown as ThunkGetState;
const TEST_USER_CREDENTIALS = { secret: "Str0ng-test-value" }; // NOSONAR

describe("auth slice", () => {
	const initialState = {
		consentCurrent: true,
		consentDeclined: false,
		dataStatus: DataStatus.IDLE,
		error: null,
		isAuthenticated: false,
		user: null,
	};

	describe("reducer", () => {
		it("returns the initial state", () => {
			expect(reducer(undefined, { type: "UNKNOWN_ACTION" })).toEqual(initialState);
		});

		it("handles login.pending action", () => {
			const action = { type: login.pending.type };
			const state = reducer(initialState, action);

			expect(state.dataStatus).toBe(DataStatus.PENDING);
			expect(state.error).toBeNull();
		});

		it("handles login.fulfilled action", () => {
			const mockUser = { email: "test@example.com", has_password: true, id: 1, is_admin: false, name: "Test User" };
			const action = {
				payload: { access_token: "fake-token", user: mockUser },
				type: login.fulfilled.type,
			};
			const state = reducer(initialState, action);

			expect(state.dataStatus).toBe(DataStatus.FULFILLED);
			expect(state.isAuthenticated).toBe(true);
			expect(state.user).toEqual(mockUser);
			expect(state.error).toBeNull();
		});

		it("handles login.rejected action with payload message", () => {
			const errorMessage = "Invalid credentials";
			const action = {
				payload: { message: errorMessage } as ThunkErrorPayload,
				type: login.rejected.type,
			};
			const state = reducer(initialState, action);

			expect(state.dataStatus).toBe(DataStatus.REJECTED);
			expect(state.error).toEqual({ message: errorMessage });
		});

		it("handles login.rejected action with default error message", () => {
			const action = {
				error: { message: "Network error" },
				type: login.rejected.type,
			};
			const state = reducer(initialState, action);

			expect(state.dataStatus).toBe(DataStatus.REJECTED);
			expect(state.error).toEqual({ message: "Network error" });
		});

		it("handles getAuthenticatedUser.pending action", () => {
			const action = { type: getAuthenticatedUser.pending.type };
			const state = reducer(initialState, action);

			expect(state.dataStatus).toBe(DataStatus.PENDING);
			expect(state.error).toBeNull();
		});

		it("handles getAuthenticatedUser.fulfilled action", () => {
			const mockUser = { email: "test@example.com", has_password: true, id: 1, is_admin: false, name: "Test User" };
			const action = {
				payload: { consent_current: false, user: mockUser },
				type: getAuthenticatedUser.fulfilled.type,
			};
			const state = reducer(initialState, action);

			expect(state.dataStatus).toBe(DataStatus.FULFILLED);
			expect(state.isAuthenticated).toBe(true);
			expect(state.user).toEqual(mockUser);
			expect(state.consentCurrent).toBe(false);
			expect(state.error).toBeNull();
		});

		it("handles getAuthenticatedUser.rejected action", () => {
			const stateWithUser = {
				...initialState,
				isAuthenticated: true,
				user: { email: "test@example.com", has_password: true, id: 1, is_admin: false, name: "Test User" },
			};
			const action = { type: getAuthenticatedUser.rejected.type };
			const state = reducer(stateWithUser, action);

			expect(state.dataStatus).toBe(DataStatus.REJECTED);
			expect(state.isAuthenticated).toBe(false);
			expect(state.user).toBeNull();
			expect(state.error).toBeNull();
		});

		it("handles register.pending action", () => {
			const action = { type: register.pending.type };
			const state = reducer(initialState, action);

			expect(state.dataStatus).toBe(DataStatus.PENDING);
			expect(state.error).toBeNull();
		});

		it("handles register.fulfilled action", () => {
			const mockUser = { email: "test@example.com", has_password: true, id: 1, is_admin: false, name: "Test User" };
			const action = {
				payload: { access_token: "fake-token", user: mockUser },
				type: register.fulfilled.type,
			};
			const state = reducer(initialState, action);

			expect(state.dataStatus).toBe(DataStatus.FULFILLED);
			expect(state.isAuthenticated).toBe(true);
			expect(state.user).toEqual(mockUser);
			expect(state.error).toBeNull();
		});

		it("handles register.rejected action with payload message", () => {
			const errorMessage = "Email already exists";
			const action = {
				payload: { message: errorMessage } as ThunkErrorPayload,
				type: register.rejected.type,
			};
			const state = reducer(initialState, action);

			expect(state.dataStatus).toBe(DataStatus.REJECTED);
			expect(state.error).toEqual({ message: errorMessage });
		});

		it("handles register.rejected action with default error message", () => {
			const action = {
				error: { message: "Network error" },
				type: register.rejected.type,
			};
			const state = reducer(initialState, action);

			expect(state.dataStatus).toBe(DataStatus.REJECTED);
			expect(state.error).toEqual({ message: "Network error" });
		});

		it("handles loginWithGoogle.pending action", () => {
			const action = { type: loginWithGoogle.pending.type };
			const state = reducer(initialState, action);

			expect(state.dataStatus).toBe(DataStatus.PENDING);
			expect(state.error).toBeNull();
		});

		it("handles loginWithGoogle.fulfilled action", () => {
			const mockUser = { email: "test@example.com", has_password: true, id: 1, is_admin: false, name: "Test User" };
			const action = {
				payload: { consent_current: false, user: mockUser },
				type: loginWithGoogle.fulfilled.type,
			};
			const state = reducer(initialState, action);

			expect(state.dataStatus).toBe(DataStatus.FULFILLED);
			expect(state.isAuthenticated).toBe(true);
			expect(state.user).toEqual(mockUser);
			expect(state.consentCurrent).toBe(false);
			expect(state.error).toBeNull();
		});

		it("handles loginWithGoogle.rejected action with payload message", () => {
			const errorMessage = "Google sign-in failed";
			const action = {
				payload: { message: errorMessage } as ThunkErrorPayload,
				type: loginWithGoogle.rejected.type,
			};
			const state = reducer(initialState, action);

			expect(state.dataStatus).toBe(DataStatus.REJECTED);
			expect(state.isAuthenticated).toBe(false);
			expect(state.user).toBeNull();
			expect(state.error).toEqual({ message: errorMessage });
		});

		it("handles loginWithGoogle.rejected action with default error message", () => {
			const action = {
				error: { message: "Google sign-in failed" },
				type: loginWithGoogle.rejected.type,
			};
			const state = reducer(initialState, action);

			expect(state.dataStatus).toBe(DataStatus.REJECTED);
			expect(state.error).toEqual({ message: "Google sign-in failed" });
		});

		it("handles clearError action", () => {
			const stateWithError = {
				...initialState,
				error: { message: "Some error" },
			};
			const action = { type: actions.clearError.type };
			const state = reducer(stateWithError, action);

			expect(state.error).toBeNull();
		});

		it("handles logout.fulfilled action", () => {
			const authenticatedState = {
				consentCurrent: true,
				consentDeclined: false,
				dataStatus: DataStatus.FULFILLED,
				error: { message: "Some error" },
				isAuthenticated: true,
				user: { email: "test@example.com", has_password: true, id: 1, is_admin: false, name: "Test User" },
			};
			const action = { type: logout.fulfilled.type };
			const state = reducer(authenticatedState, action);

			expect(state.isAuthenticated).toBe(false);
			expect(state.user).toBeNull();
			expect(state.error).toBeNull();
			expect(state.dataStatus).toBe(DataStatus.FULFILLED);
		});

		it("handles logout.pending action", () => {
			const action = { type: logout.pending.type };
			const state = reducer(initialState, action);

			expect(state.dataStatus).toBe(DataStatus.PENDING);
			expect(state.error).toBeNull();
		});

		it("handles logout.rejected action", () => {
			const authenticatedState = {
				consentCurrent: true,
				consentDeclined: false,
				dataStatus: DataStatus.FULFILLED,
				error: { message: "Some error" },
				isAuthenticated: true,
				user: { email: "test@example.com", has_password: true, id: 1, is_admin: false, name: "Test User" },
			};
			const action = { type: logout.rejected.type };
			const state = reducer(authenticatedState, action);

			expect(state.dataStatus).toBe(DataStatus.REJECTED);
			expect(state.isAuthenticated).toBe(false);
			expect(state.user).toBeNull();
			expect(state.error).toBeNull();
		});

		// Documents published mid-session close the gate, not the session: the
		// player stays signed in and is asked again, and whether they declined
		// an earlier version is not something this refusal reports.
		it("raises the consent gate on consentRequired and keeps everything else", () => {
			const playingState = {
				consentCurrent: true,
				consentDeclined: false,
				dataStatus: DataStatus.FULFILLED,
				error: null,
				isAuthenticated: true,
				user: { email: "test@example.com", has_password: true, id: 1, is_admin: false, name: "Test User" },
			};

			expect(reducer(playingState, consentRequired())).toEqual({
				...playingState,
				consentCurrent: false,
			});
		});
	});

	describe("register thunk", () => {
		it("calls authApi.register and stores token in storage on success", async () => {
			const mockResponse = {
				access_token: "fake-token",
				user: { email: "test@example.com", has_password: true, id: 1, is_admin: false, name: "Test User" },
			};
			const authApiMock = { register: vi.fn().mockResolvedValue(mockResponse) };
			const storageMock = { set: vi.fn<() => Promise<void>>().mockResolvedValue() };
			const extra = { authApi: authApiMock, storage: storageMock } as unknown as ThunkExtra;

			const payload = {
				accepted_terms: true,
				email: "test@example.com",
				name: "Test User",
				password: TEST_USER_CREDENTIALS.secret,
				password_confirmation: TEST_USER_CREDENTIALS.secret,
			};

			const thunk = register(payload);
			const result = await thunk(mockDispatch, mockGetState, extra);

			expect(authApiMock.register).toHaveBeenCalledWith(payload);
			expect(storageMock.set).toHaveBeenCalledWith(StorageKey.TOKEN, mockResponse.access_token);
			expect(result.payload).toEqual(mockResponse);
		});

		it("returns rejected value on api error", async () => {
			const errorMessage = "API error";
			const authApiMock = { register: vi.fn().mockRejectedValue(new Error(errorMessage)) };
			const storageMock = { set: vi.fn() };
			const extra = { authApi: authApiMock, storage: storageMock } as unknown as ThunkExtra;

			const payload = {
				accepted_terms: true,
				email: "test@example.com",
				name: "Test User",
				password: TEST_USER_CREDENTIALS.secret,
				password_confirmation: TEST_USER_CREDENTIALS.secret,
			};

			const thunk = register(payload);
			const result = await thunk(mockDispatch, mockGetState, extra);

			expect(result.meta.requestStatus).toBe("rejected");
			expect((result.payload as ThunkErrorPayload).message).toBe(errorMessage);
		});
	});

	describe("getAuthenticatedUser thunk", () => {
		it("calls authApi.getAuthenticatedUser on success", async () => {
			const mockUser = { email: "test@example.com", has_password: true, id: 1, is_admin: false, name: "Test User" };
			const authApiMock = { getAuthenticatedUser: vi.fn().mockResolvedValue(mockUser) };
			const storageMock = { drop: vi.fn(), has: vi.fn().mockResolvedValue(true), set: vi.fn() };
			const extra = { authApi: authApiMock, storage: storageMock } as unknown as ThunkExtra;

			const thunk = getAuthenticatedUser();
			const result = await thunk(mockDispatch, mockGetState, extra);

			expect(authApiMock.getAuthenticatedUser).toHaveBeenCalled();
			expect(result.payload).toEqual(mockUser);
		});

		it("returns rejected value on api error", async () => {
			const errorMessage = "API error";
			const authApiMock = {
				getAuthenticatedUser: vi.fn().mockRejectedValue(new Error(errorMessage)),
			};
			const storageMock = { drop: vi.fn(), has: vi.fn().mockResolvedValue(true), set: vi.fn() };
			const extra = { authApi: authApiMock, storage: storageMock } as unknown as ThunkExtra;

			const thunk = getAuthenticatedUser();
			const result = await thunk(mockDispatch, mockGetState, extra);

			expect(result.meta.requestStatus).toBe("rejected");
			expect((result.payload as ThunkErrorPayload).message).toBe(errorMessage);
		});

		it("rejects with the 401 payload without dropping the token (the API layer handles that)", async () => {
			const error = new HTTPError({
				errorType: ServerErrorType.COMMON,
				message: "Unauthorized",
				status: HTTPCode.UNAUTHORIZED,
			});
			const authApiMock = { getAuthenticatedUser: vi.fn().mockRejectedValue(error) };
			const storageMock = { drop: vi.fn(), has: vi.fn().mockResolvedValue(true), set: vi.fn() };
			const extra = { authApi: authApiMock, storage: storageMock } as unknown as ThunkExtra;

			const thunk = getAuthenticatedUser();
			const result = await thunk(mockDispatch, mockGetState, extra);

			expect(result.meta.requestStatus).toBe("rejected");
			expect((result.payload as ThunkErrorPayload).status).toBe(HTTPCode.UNAUTHORIZED);
			expect(storageMock.drop).not.toHaveBeenCalled();
		});

		it("returns rejected value if no token in storage", async () => {
			const authApiMock = { getAuthenticatedUser: vi.fn() };
			const storageMock = { drop: vi.fn(), has: vi.fn().mockResolvedValue(false), set: vi.fn() };
			const extra = { authApi: authApiMock, storage: storageMock } as unknown as ThunkExtra;

			const thunk = getAuthenticatedUser();
			const result = await thunk(mockDispatch, mockGetState, extra);

			expect(authApiMock.getAuthenticatedUser).not.toHaveBeenCalled();
			expect(result.meta.requestStatus).toBe("rejected");
			expect((result.payload as ThunkErrorPayload).message).toBe("No token found");
		});
	});

	describe("logout thunk", () => {
		it("calls authApi.logout and drops token from storage", async () => {
			const authApiMock = { logout: vi.fn<() => Promise<void>>().mockResolvedValue() };
			const storageMock = { drop: vi.fn<() => Promise<void>>().mockResolvedValue() };
			const extra = { authApi: authApiMock, storage: storageMock } as unknown as ThunkExtra;

			const thunk = logout();
			await thunk(mockDispatch, mockGetState, extra);

			expect(authApiMock.logout).toHaveBeenCalled();
			expect(storageMock.drop).toHaveBeenCalledWith(StorageKey.TOKEN);
		});

		it("drops token from storage even if authApi.logout fails", async () => {
			const authApiMock = { logout: vi.fn().mockRejectedValue(new Error("Network error")) };
			const storageMock = { drop: vi.fn<() => Promise<void>>().mockResolvedValue() };
			const extra = { authApi: authApiMock, storage: storageMock } as unknown as ThunkExtra;

			const thunk = logout();
			const result = await thunk(mockDispatch, mockGetState, extra);

			expect(result.meta.requestStatus).toBe("fulfilled");
			expect(authApiMock.logout).toHaveBeenCalled();
			expect(storageMock.drop).toHaveBeenCalledWith(StorageKey.TOKEN);
		});
	});

	describe("loginWithGoogle thunk", () => {
		it("stores token and returns authenticated user on success", async () => {
			const mockUser = { email: "test@example.com", has_password: true, id: 1, is_admin: false, name: "Test User" };
			const token = "google-access-token";
			const authApiMock = { getAuthenticatedUser: vi.fn().mockResolvedValue(mockUser) };
			const storageMock = {
				drop: vi.fn(),
				set: vi.fn<() => Promise<void>>().mockResolvedValue(),
			};
			const extra = { authApi: authApiMock, storage: storageMock } as unknown as ThunkExtra;

			const thunk = loginWithGoogle(token);
			const result = await thunk(mockDispatch, mockGetState, extra);

			expect(storageMock.set).toHaveBeenCalledWith(StorageKey.TOKEN, token);
			expect(authApiMock.getAuthenticatedUser).toHaveBeenCalled();
			expect(result.payload).toEqual(mockUser);
		});

		it("drops token from storage on API failure", async () => {
			const token = "google-access-token";
			const authApiMock = {
				getAuthenticatedUser: vi.fn().mockRejectedValue(new Error("API error")),
			};
			const storageMock = {
				drop: vi.fn<() => Promise<void>>().mockResolvedValue(),
				set: vi.fn<() => Promise<void>>().mockResolvedValue(),
			};
			const extra = { authApi: authApiMock, storage: storageMock } as unknown as ThunkExtra;

			const thunk = loginWithGoogle(token);
			await thunk(mockDispatch, mockGetState, extra);

			expect(storageMock.drop).toHaveBeenCalledWith(StorageKey.TOKEN);
		});

		it("returns rejected value on API failure", async () => {
			const token = "google-access-token";
			const errorMessage = "API error";
			const authApiMock = {
				getAuthenticatedUser: vi.fn().mockRejectedValue(new Error(errorMessage)),
			};
			const storageMock = {
				drop: vi.fn<() => Promise<void>>().mockResolvedValue(),
				set: vi.fn<() => Promise<void>>().mockResolvedValue(),
			};
			const extra = { authApi: authApiMock, storage: storageMock } as unknown as ThunkExtra;

			const thunk = loginWithGoogle(token);
			const result = await thunk(mockDispatch, mockGetState, extra);

			expect(result.meta.requestStatus).toBe("rejected");
			expect((result.payload as ThunkErrorPayload).message).toBe(errorMessage);
		});
	});

	describe("fetchGoogleRedirectUrl thunk", () => {
		it("calls authApi.getGoogleRedirectUrl and returns redirect url on success", async () => {
			const redirectUrl = "https://accounts.google.com/o/oauth2/auth?client_id=test";
			const authApiMock = {
				getGoogleRedirectUrl: vi.fn().mockResolvedValue({ url: redirectUrl }),
			};
			const extra = { authApi: authApiMock } as unknown as ThunkExtra;

			const thunk = fetchGoogleRedirectUrl();
			const result = await thunk(mockDispatch, mockGetState, extra);

			expect(authApiMock.getGoogleRedirectUrl).toHaveBeenCalled();
			expect(result.meta.requestStatus).toBe("fulfilled");
			expect(result.payload).toBe(redirectUrl);
		});

		it("returns rejected value with normalized error on api failure", async () => {
			const errorMessage = "Network error";
			const authApiMock = {
				getGoogleRedirectUrl: vi.fn().mockRejectedValue(new Error(errorMessage)),
			};
			const extra = { authApi: authApiMock } as unknown as ThunkExtra;

			const thunk = fetchGoogleRedirectUrl();
			const result = await thunk(mockDispatch, mockGetState, extra);

			expect(result.meta.requestStatus).toBe("rejected");
			expect((result.payload as ThunkErrorPayload).message).toBe(errorMessage);
		});
	});

	describe("login thunk", () => {
		it("calls authApi.login and stores token in storage on success", async () => {
			const mockResponse = {
				access_token: "fake-token",
				user: { email: "test@example.com", has_password: true, id: 1, is_admin: false, name: "Test User" },
			};
			const authApiMock = { login: vi.fn().mockResolvedValue(mockResponse) };
			const storageMock = { set: vi.fn<() => Promise<void>>().mockResolvedValue() };
			const extra = { authApi: authApiMock, storage: storageMock } as unknown as ThunkExtra;

			const payload = {
				email: "test@example.com",
				password: TEST_USER_CREDENTIALS.secret,
			};

			const thunk = login(payload);
			const result = await thunk(mockDispatch, mockGetState, extra);

			expect(authApiMock.login).toHaveBeenCalledWith(payload);
			expect(storageMock.set).toHaveBeenCalledWith(StorageKey.TOKEN, mockResponse.access_token);
			expect(result.payload).toEqual(mockResponse);
		});

		it("returns rejected value on api error", async () => {
			const errorMessage = "API error";
			const authApiMock = { login: vi.fn().mockRejectedValue(new Error(errorMessage)) };
			const storageMock = { set: vi.fn() };
			const extra = { authApi: authApiMock, storage: storageMock } as unknown as ThunkExtra;

			const payload = {
				email: "test@example.com",
				password: TEST_USER_CREDENTIALS.secret,
			};

			const thunk = login(payload);
			const result = await thunk(mockDispatch, mockGetState, extra);

			expect(result.meta.requestStatus).toBe("rejected");
			expect((result.payload as ThunkErrorPayload).message).toBe(errorMessage);
		});
	});

	describe("consent refusal", () => {
		it("restricts the account when the refusal is the answer that stands", () => {
			const action = {
				payload: { consent_current: false, consent_declined: true },
				type: declineConsents.fulfilled.type,
			};
			const state = reducer(initialState, action);

			expect(state.consentCurrent).toBe(false);
			expect(state.consentDeclined).toBe(true);
		});

		// The reason the endpoint answers with a body at all: an acceptance
		// already on record for the same version outranks the refusal, and a
		// client that assumed "refused means restricted" would show a lie.
		it("leaves access intact when an acceptance outranks the refusal", () => {
			const action = {
				payload: { consent_current: true, consent_declined: false },
				type: declineConsents.fulfilled.type,
			};
			const state = reducer(initialState, action);

			expect(state.consentCurrent).toBe(true);
			expect(state.consentDeclined).toBe(false);
		});

		it("clears the refusal once the terms are accepted", () => {
			const declinedState = { ...initialState, consentCurrent: false, consentDeclined: true };
			const state = reducer(declinedState, { type: acceptConsents.fulfilled.type });

			expect(state.consentCurrent).toBe(true);
			expect(state.consentDeclined).toBe(false);
		});

		it("calls profileApi.declineConsents and returns the resulting state", async () => {
			const consentState = { consent_current: false, consent_declined: true };
			const profileApiMock = { declineConsents: vi.fn().mockResolvedValue(consentState) };
			const extra = { profileApi: profileApiMock } as unknown as ThunkExtra;

			const result = await declineConsents()(mockDispatch, mockGetState, extra);

			expect(profileApiMock.declineConsents).toHaveBeenCalled();
			expect(result.payload).toEqual(consentState);
		});

		it("returns rejected value on api error", async () => {
			const errorMessage = "API error";
			const profileApiMock = {
				declineConsents: vi.fn().mockRejectedValue(new Error(errorMessage)),
			};
			const extra = { profileApi: profileApiMock } as unknown as ThunkExtra;

			const result = await declineConsents()(mockDispatch, mockGetState, extra);

			expect(result.meta.requestStatus).toBe("rejected");
			expect((result.payload as ThunkErrorPayload).message).toBe(errorMessage);
		});
	});
});
