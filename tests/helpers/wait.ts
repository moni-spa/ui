/** Lets what was left for later happen: the observers, and also what those set going. */
export const wait = async (ms = 5): Promise<void> => {
  for (const turn of [ms, 1, 1]) await new Promise((resolve) => setTimeout(resolve, turn));
};
