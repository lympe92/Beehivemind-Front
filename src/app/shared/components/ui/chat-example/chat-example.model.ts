/** One part of the assistant's answer: a paragraph, or the numbered list it repeats from the diagnosis. */
export type ChatExampleBlock = { text: string } | { list: string[] };

/** A question to Aristaeus and his answer, shown on a public page as the product shows them. */
export interface ChatExample {
  /** The line beside his name: which hive the conversation is about. */
  about: string;
  question: string;
  answer: ChatExampleBlock[];
  /** The composer's placeholder. */
  placeholder: string;
}
