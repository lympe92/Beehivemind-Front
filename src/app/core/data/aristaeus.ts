import { ChatExample } from '../../shared/components/ui/chat-example/chat-example.model';

/**
 * What the public pages show of Aristaeus (brief
 * `ARISTAEUS-PUBLIC-SITE-2026-12-30`). The conversation is not written for the
 * page: it is the answer the assistant gave about one hive (inspected in
 * September, October and November, the last visit finding Nosema), the same
 * one the dashboard's help video shows. If the assistant's instructions or the
 * rules change what he says, take it again from a real conversation.
 */
export const ARISTAEUS_EXAMPLE: ChatExample = {
  about: 'About Beehive 14 · Kalamos North',
  question: 'What should I do first for this hive?',
  answer: [
    { text: "According to the app's diagnosis, the first action is to apply a Nosema treatment. This is because Nosema infection is a medium-risk issue, and treating it promptly is crucial to prevent further damage to the colony." },
    { text: "Here are the app's recommended actions, in order, as stated:" },
    {
      list: [
        'Apply Nosema treatment',
        'Consult experienced beekeeper or veterinarian',
        'Replace old/dark combs',
        'Schedule follow-up inspection in 7 days',
        'Insulate hive for winter',
        'Pollen substitute feeding',
        'Reduce hive entrance',
        'Sugar syrup feeding',
      ],
    },
    { text: "As for why Nosema treatment is the first priority, it's because the infection can weaken the colony and reduce its chances of survival over winter." },
  ],
  placeholder: 'Ask about this hive…',
};

/**
 * His other mode: opened from the menu, with no hive and none of the account's
 * records, for whoever is learning. Also a real answer: the production
 * assistant's, on 2026-12-30, to a beekeeper whose profile says United Kingdom,
 * word for word.
 */
export const ARISTAEUS_TEACHING_EXAMPLE: ChatExample = {
  about: 'General beekeeping · no hive',
  question: "I'm getting my first hive this spring. What should I learn before the bees arrive?",
  answer: [
    { text: 'Focus on learning the anatomy of a honey bee colony, specifically the roles of the queen, drones, and workers. Understand the life cycle of the brood and how to identify a healthy queen or queen cells.' },
    { text: 'Study the components of your hive equipment, such as the brood box, supers, frames, and the hive tool, so you can move quickly and confidently during inspections.' },
    { text: 'Learn how to perform a basic hive inspection: how to open the hive without stressing the bees, how to smoke the colony, and what signs to look for regarding temperament and health.' },
    { text: 'Research the local nectar flows in your region of the UK to know when to add supers and when to begin winter preparations.' },
    { text: 'Read up on Varroa mite management. Learn about the different types of treatments, such as formic acid or oxalic acid, and the timing for their application. Always follow the product label and local regulations for dosages.' },
    { text: 'Understand the signs of common pests and diseases. If you suspect a notifiable disease like American foulbrood, you must contact your local authority immediately.' },
  ],
  placeholder: 'Ask anything about bees…',
};

/** The assistant's allowance, as the plans and his own page state it (the API's `AI_CHAT_FREE_MONTHLY_LIMIT`). */
export const ARISTAEUS_FREE_QUESTIONS = 10;
