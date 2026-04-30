export interface JinResponse {
	Complement: Record<string, string[]>;
	Insult: Record<string, string[]>;
	Conversate: Record<string, string[]>;
}

export interface JinPersonality {
	Personality: string;
}

export const JIN_PERSONALITIES: Record<number, JinPersonality> = {
	1: { Personality: "Friendly" },
	2: { Personality: "Friendly" },
	3: { Personality: "Friendly" },
	4: { Personality: "Friendly" },
	5: { Personality: "Friendly" },
	6: { Personality: "Friendly" },
	7: { Personality: "Friendly" },
	8: { Personality: "Friendly" },
	9: { Personality: "Friendly" },
};

export const JIN_RESPONSES: Record<number, JinResponse> = {
	250: {
		Complement: {
			Aggressive: ["You disgust me.", "That won't work."],
			Friendly: ["Why do you keep me trapped in here?", "Hmm..."],
		},
		Insult: {
			Aggressive: ["You've got some nerve...", "Haha... Don't make me laugh puny human."],
			Friendly: ["Release me this instant!", "I'll destroy you!"],
		},
		Conversate: {
			Aggressive: ["Leave me be, fool.", "...", "Why would I converse with the likes of you."],
			Friendly: ["Let me out.", "We have nothing to talk about."],
		},
	},
	500: {
		Complement: {
			Aggressive: ["I'll crush you!", "Don't think that we are friends."],
			Friendly: ["Hmm.. thanks."],
		},
		Insult: {
			Aggressive: ["Become stronger.", "I feed on your hatred... hahaha..."],
			Friendly: ["Don't make me angry, human.", "Do you want me to break this seal?"],
		},
		Conversate: {
			Aggressive: ["You are an ant.", "So weak..."],
			Friendly: ["Does the sun still shine out there?", "It's been a while."],
		},
	},
	800: {
		Complement: {
			Aggressive: ["Weak..."],
			Friendly: ["You're not so bad yourself.", "How are you doing?"],
		},
		Insult: {
			Aggressive: ["Heh, I like your attitude.", "", "You're soft."],
			Friendly: ["For what reason do you insult me?"],
		},
		Conversate: {
			Aggressive: ["Not bad, weakling.", ""],
			Friendly: ["You are growing strong.", "Avoid the shinobi with red clouds."],
		},
	},
	1000: {
		Complement: {
			Aggressive: ["You're too soft.", "Stop it."],
			Friendly: ["You are growing strong.", "Avoid the shinobi with red clouds."],
		},
		Insult: {
			Aggressive: ["...What?"],
			Friendly: ["...?"],
		},
		Conversate: {
			Aggressive: ["Let's take them out!", "You need any chakra?", "Heh.", "Avoid the shinobi with red clouds."],
			Friendly: ["You are strong now.", "Avoid the shinobi with red clouds.", "Let's crush our enemies!"],
		},
	},
};
