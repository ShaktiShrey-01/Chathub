export function formatMessageTime(date) {
    const messageDate = new Date(date);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const messageDay = new Date(messageDate.getFullYear(), messageDate.getMonth(), messageDate.getDate());

    if (messageDay.getTime() === today.getTime()) {
      // Today - show time only
      return messageDate.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
    } else if (messageDay.getTime() === yesterday.getTime()) {
      // Yesterday
      return "Yesterday";
    } else {
      // Older - show date
      const daysDiff = Math.floor((today - messageDay) / (1000 * 60 * 60 * 24));
      if (daysDiff < 7) {
        // Within a week - show day name
        return messageDate.toLocaleDateString("en-US", { weekday: "short" });
      } else {
        // Older - show date
        return messageDate.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });
      }
    }
  }

// Helper function to get profile picture with fallback
export function getProfilePic(profilePic) {
  // Check if profilePic is null, undefined, or empty string
  if (!profilePic || profilePic.trim() === "") {
    return "/default_profile.avif";
  }
  return profilePic;
}

// Error handler for broken images
export function handleImageError(e) {
  e.target.src = "/default_profile.avif";
}