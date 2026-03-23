// Utility functions for storing messages in localStorage as fallback

export const getStoredMessages = (userId) => {
  try {
    const stored = localStorage.getItem(`messages_${userId}`);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error("Error reading from localStorage:", error);
    return [];
  }
};

export const saveMessage = (userId, message) => {
  try {
    const messages = getStoredMessages(userId);
    messages.push({
      ...message,
      _id: message._id || `local_${Date.now()}`,
      createdAt: message.createdAt || new Date().toISOString(),
    });
    localStorage.setItem(`messages_${userId}`, JSON.stringify(messages));
    return message;
  } catch (error) {
    console.error("Error saving to localStorage:", error);
    return message;
  }
};

export const getStoredMessage = (messageId) => {
  try {
    const allMessages = localStorage.getItem("all_messages");
    if (!allMessages) return null;
    const messages = JSON.parse(allMessages);
    return messages.find(m => m._id === messageId);
  } catch (error) {
    console.error("Error reading from localStorage:", error);
    return null;
  }
};

export const updateStoredMessage = (messageId, updates) => {
  try {
    const allMessages = localStorage.getItem("all_messages");
    if (!allMessages) return null;
    
    const messages = JSON.parse(allMessages);
    const index = messages.findIndex(m => m._id === messageId);
    
    if (index !== -1) {
      messages[index] = { ...messages[index], ...updates };
      localStorage.setItem("all_messages", JSON.stringify(messages));
      return messages[index];
    }
    return null;
  } catch (error) {
    console.error("Error updating localStorage:", error);
    return null;
  }
};
