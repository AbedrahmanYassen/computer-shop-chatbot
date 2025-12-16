/**
 * Extracts a specific block of text starting after a custom header ("**new Info**")
 * and converts the content into an array of bullet points.
 * * @param {string} llmResponse The full text response from the LLM.
 * @returns {string[]} An array of cleaned bullet point strings, or an empty array.
 */
function extractNewInfo(llmResponse) {
    // 1. Define the Regex Pattern
    // Looks for literal bold text **new Info** followed by content (captured in group 1)
    const regex = /\*\*new Info\*\*\s*([\s\S]*)/s;

    const match = llmResponse.match(regex);

    // If no match is found, return an empty array
    if (!match || match.length < 2) {
        return [];
    }

    const rawContent = match[1];

    // 2. Clean and Split the Content
    const newInfoArray = rawContent
        .trim() // Remove leading/trailing whitespace from the block
        .split('\n') // Split the block into lines
        .map(line => line.replace(/^[\s\uFEFF\xA0]*[\-\*\•] /g, '').trim()) // Remove bullet points (*, -, •) and surrounding whitespace from each line
        .filter(line => line.length > 0); // Filter out any empty lines

    return newInfoArray;
}

// Export the function so it can be imported elsewhere
export { extractNewInfo };