// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "@testing-library/jest-dom/vitest";

import type * as HooksModule from "~/libs/hooks/hooks";

import { type GameDescriptionDto } from "~/libs/types/types";

const { mockGameState } = vi.hoisted(() => ({
	mockGameState: {
		board: {
			activeKey: null,
			allMatched: false,
			answerCards: [{ key: "ans-0", type: "answer", value: 3 }],
			boardSize: { height: 200, width: 200 },
			buildAnswers: vi.fn(() => []),
			equationCards: [{ equationId: 1, key: "eq-1", operandA: 3, operandB: 1, type: "equation" }],
			onDragEnd: vi.fn(),
			onDragMove: vi.fn(),
			onDragStart: vi.fn(),
			pairs: { "eq-1": null },
			positions: { "ans-0": { x: 50, y: 50 }, "eq-1": { x: 0, y: 0 } },
			reset: vi.fn(),
		},
		errorKind: null,
		handleReset: vi.fn(),
		handleSubmit: vi.fn(),
		hasSubmitError: false,
		isSubmitting: false,
		level: {
			equations: [{ id: 1, operand_a: 3, operand_b: 1, result: 3 }],
			id: 3,
			image_url: null,
			operator: "×",
			title: "Multiply by 3",
			title_audio_url: null,
		},
		limitDetails: null as null | Record<string, unknown>,
		status: "fulfilled",
		submitResult: null,
	},
}));

vi.mock("~/libs/hooks/hooks", async (importOriginal) => {
	const actual = await importOriginal<typeof HooksModule>();

	return { ...actual, useArithmeticGame: () => mockGameState };
});

import { ArithmeticLevelCard } from "~/libs/components/arithmetic-level-card/arithmetic-level-card";

const MOCK_GAME: GameDescriptionDto = {
	description: "Multiply",
	icon_url: "/icon.svg",
	id: "game-1",
	key: "multiplication_table" as GameDescriptionDto["key"],
	title: "Multiplication",
};

const renderCard = (): void => {
	render(
		<MemoryRouter>
			<ArithmeticLevelCard game={MOCK_GAME} levelId={3} />
		</MemoryRouter>
	);
};

describe("ArithmeticLevelCard", () => {
	beforeEach(() => {
		mockGameState.level.operator = "×";
		mockGameState.limitDetails = null;
		mockGameState.status = "fulfilled";
	});

	afterEach(() => {
		cleanup();
	});

	it("renders the level title", () => {
		renderCard();

		expect(screen.getByRole("heading", { name: "Multiply by 3" })).toBeInTheDocument();
	});

	it("renders the multiplication operator from the level DTO", () => {
		mockGameState.level.operator = "×";

		renderCard();

		expect(screen.getByText("3 × 1 =")).toBeInTheDocument();
	});

	it("renders the addition operator from the level DTO", () => {
		mockGameState.level.operator = "+";

		renderCard();

		expect(screen.getByText("3 + 1 =")).toBeInTheDocument();
	});

	// The refusal arrives as a rejection like any other, so the notice has to
	// win over the fallback message that every other rejection gets.
	it("shows the limit notice instead of a load error when the allowance is spent", () => {
		mockGameState.status = "rejected";
		mockGameState.limitDetails = {
			limit_kind: "started",
			purchasing_enabled: true,
			resets_at: "2026-09-29T00:00:00Z",
		};

		renderCard();

		expect(screen.getByRole("status")).toBeInTheDocument();
		expect(screen.getByText(/opened every level/i)).toBeInTheDocument();
		// The notice is all that is left on screen, so the card has to hand it a
		// way back to this game's own levels.
		expect(screen.getByRole("link", { name: /back to levels/i })).toHaveAttribute(
			"href",
			`/games/${MOCK_GAME.id}`
		);
	});
});
