import { describe, expect, it } from "vitest";

import { FIRST_INDEX, VALIDATION_MESSAGES } from "~/libs/constants/constants";
import {
	basicPasswordSchema,
	emailSchema,
	nameSchema,
	passwordSchema,
} from "~/libs/validation-schemas/validation-schemas";

describe("Validation Schemas", () => {
	describe("emailSchema", () => {
		it("should validate correct email", () => {
			const result = emailSchema.safeParse("test@example.com");
			expect(result.success).toBe(true);
		});

		it("should normalize email (trimming and lowercasing)", () => {
			const result = emailSchema.safeParse("  Test@Example.COM  ");
			expect(result.success).toBe(true);

			if (result.success) {
				expect(result.data).toBe("test@example.com");
			}
		});

		it("should fail for invalid email format", () => {
			const result = emailSchema.safeParse("invalid-email");

			expect(result.success).toBe(false);

			if (!result.success) {
				expect(result.error.issues[FIRST_INDEX]?.message).toBe(
					VALIDATION_MESSAGES.INVALID_EMAIL_FORMAT
				);
			}
		});

		it("should fail for empty string", () => {
			const result = emailSchema.safeParse("");
			expect(result.success).toBe(false);
		});
	});

	describe("nameSchema", () => {
		it("should validate correct name", () => {
			const result = nameSchema.safeParse("John Doe");
			expect(result.success).toBe(true);
		});

		it("should validate name with whitespace (trimming)", () => {
			const result = nameSchema.safeParse("  John  ");
			expect(result.success).toBe(true);

			if (result.success) {
				expect(result.data).toBe("John");
			}
		});

		it("should fail for empty string", () => {
			const result = nameSchema.safeParse("");

			expect(result.success).toBe(false);

			if (!result.success) {
				expect(result.error.issues[FIRST_INDEX]?.message).toBe(VALIDATION_MESSAGES.MIN_NAME_LENGTH);
			}
		});
	});

	describe("passwordSchema", () => {
		it("should validate correct password", () => {
			const result = passwordSchema.safeParse("Password123");
			expect(result.success).toBe(true);
		});

		it("should preserve leading and trailing spaces", () => {
			const passwordWithSpaces = "  Password123  ";
			const result = passwordSchema.safeParse(passwordWithSpaces);

			expect(result.success).toBe(true);

			if (result.success) {
				expect(result.data).toBe(passwordWithSpaces);
			}
		});

		it("should fail if password is too short", () => {
			const result = passwordSchema.safeParse("12345");

			expect(result.success).toBe(false);

			if (!result.success) {
				expect(result.error.issues[FIRST_INDEX]?.message).toBe(VALIDATION_MESSAGES.MIN_PW_LENGTH);
			}
		});

		it("should fail if password does not contain a number", () => {
			const result = passwordSchema.safeParse("Password");

			expect(result.success).toBe(false);

			if (!result.success) {
				const issue = result.error.issues.find(
					(index) => index.message === VALIDATION_MESSAGES.PW_CONTAINS_NUMBER
				);
				expect(issue).toBeDefined();
			}
		});

		it("should fail if password does not contain a lowercase letter", () => {
			const result = passwordSchema.safeParse("PASSWORD123");

			expect(result.success).toBe(false);

			if (!result.success) {
				const issue = result.error.issues.find(
					(index) => index.message === VALIDATION_MESSAGES.PW_CONTAINS_LOWERCASE
				);
				expect(issue).toBeDefined();
			}
		});

		it("should fail if password does not contain an uppercase letter", () => {
			const result = passwordSchema.safeParse("password123");

			expect(result.success).toBe(false);

			if (!result.success) {
				const issue = result.error.issues.find(
					(index) => index.message === VALIDATION_MESSAGES.PW_CONTAINS_UPPERCASE
				);
				expect(issue).toBeDefined();
			}
		});
	});

	describe("basicPasswordSchema", () => {
		it("should validate simple password", () => {
			const result = basicPasswordSchema.safeParse("123");
			expect(result.success).toBe(true);
		});

		it("should fail for empty string", () => {
			const result = basicPasswordSchema.safeParse("");

			expect(result.success).toBe(false);

			if (!result.success) {
				expect(result.error.issues[FIRST_INDEX]?.message).toBe(VALIDATION_MESSAGES.PW_REQUIRED);
			}
		});
	});
});
