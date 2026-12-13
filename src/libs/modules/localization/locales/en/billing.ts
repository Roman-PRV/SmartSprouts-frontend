const billing = {
	limitReached: {
		completed: "You have finished every level available today.",
		resets: "You can play again on {{time}}.",
		seePlans: "See plans",
		started: "You have opened every level available today.",
		title: "That is all for today",
	},
	plan: {
		allowance: {
			completed: "Levels finished today",
			noLimit: "No limit",
			remaining: "{{remaining}} of {{limit}} left",
			started: "Levels opened today",
		},
		error: "Could not load your plan. Please try again.",
		resets: "Allowances reset at {{time}}.",
		tier: {
			free: "Free",
			plus: "Plus",
			premium: "Premium",
			unlimited: "Unlimited",
		},
		title: "Your plan",
	},
	profile: {
		seePlan: "See your plan",
		title: "Today's allowance",
	},
};

export { billing };
