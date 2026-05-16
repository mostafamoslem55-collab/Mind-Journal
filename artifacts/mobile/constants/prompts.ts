export const DAILY_PROMPTS = [
  "What is one thing that brought you a small moment of joy today?",
  "Describe a challenge you faced recently. What did it teach you?",
  "What are three things you are grateful for right now?",
  "How are you feeling in your body today? Notice any tension or ease.",
  "What emotion has been most present for you lately? Where do you feel it?",
  "Write about a person who has positively influenced your life this week.",
  "What is something you have been avoiding? What would help you face it?",
  "Describe your ideal version of tomorrow. What would make it a good day?",
  "What thought keeps returning to your mind? Explore it without judgment.",
  "What do you need more of right now — rest, connection, movement, or creativity?",
  "Write about a moment this week when you felt fully present.",
  "What is one small act of kindness you could do for yourself today?",
  "What are you worried about? Write it out and see if it loses some of its power.",
  "Describe something beautiful you noticed today, however small.",
  "What does your inner critic say most often? How would you respond to a friend who said that?",
  "What does 'being well' mean to you right now?",
  "Write about a memory that makes you feel safe or at peace.",
  "What is one thing you accomplished recently that you haven't given yourself credit for?",
  "What boundaries do you need to set or protect right now?",
  "If your body could speak, what would it tell you today?",
  "What habit or pattern are you ready to let go of?",
  "Who in your life makes you feel most like yourself? Why?",
  "Describe a time you showed resilience. What got you through?",
  "What are you looking forward to, even in a small way?",
  "Write a letter of compassion to your past self from one year ago.",
  "What is weighing on your mind that you haven't spoken out loud yet?",
  "What does rest look like for you, and are you getting enough of it?",
  "Name five things you can see, four you can feel, three you can hear. How do you feel now?",
  "What story are you telling yourself about your life right now? Is it true?",
  "What would you do if you knew it was impossible to fail?",
];

export function getDailyPrompt(): string {
  const now = new Date();
  const dayOfYear = Math.floor(
    (now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000
  );
  return DAILY_PROMPTS[dayOfYear % DAILY_PROMPTS.length];
}

export function getPromptForDate(date: Date): string {
  const dayOfYear = Math.floor(
    (date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000
  );
  return DAILY_PROMPTS[dayOfYear % DAILY_PROMPTS.length];
}
